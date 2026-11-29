use kernel::city::City;
use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::outbox;
use serde_json::json;
use sqlx::PgPool;

pub async fn expire_subscriptions(kernel: &Kernel, batch: i64) -> Result<usize> {
    expire_on(kernel.db.pool(), batch).await
}

pub async fn remind_expiring_subscriptions(kernel: &Kernel, batch: i64) -> Result<usize> {
    remind_on(kernel.db.pool(), batch).await
}

pub(super) async fn expire_on(pool: &PgPool, batch: i64) -> Result<usize> {
    let ids: Vec<String> = sqlx::query_scalar(
        "SELECT id FROM owner_plan_subscriptions WHERE status = 'ACTIVE' AND ends_at IS NOT NULL AND ends_at <= now() ORDER BY ends_at, id LIMIT $1",
    )
    .bind(batch)
    .fetch_all(pool)
    .await?;
    let mut expired = 0;
    for id in ids {
        let mut tx = pool.begin().await?;
        let row: Option<(String, String, String)> = sqlx::query_as(
            "SELECT city_id, owner_id, plan_id FROM owner_plan_subscriptions WHERE id = $1 AND status = 'ACTIVE' AND ends_at IS NOT NULL AND ends_at <= now() FOR UPDATE",
        )
        .bind(&id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some((city_code, owner_id, plan_id)) = row else {
            continue;
        };
        let city = City::from_code(&city_code)?;
        sqlx::query("UPDATE owner_plan_subscriptions SET status = 'EXPIRED', updated_at = now() WHERE id = $1")
            .bind(&id)
            .execute(&mut *tx)
            .await?;
        let owner_user = super::events::owner_user(&mut tx, &owner_id).await?;
        outbox::enqueue(&mut tx, city, "plan_subscription", &id, "plan.subscription_expired",
            json!({ "subscriptionId": id, "ownerId": owner_id, "ownerUserId": owner_user, "planId": plan_id })).await?;
        tx.commit().await?;
        expired += 1;
    }
    Ok(expired)
}

pub(super) async fn remind_on(pool: &PgPool, batch: i64) -> Result<usize> {
    let ids: Vec<String> = sqlx::query_scalar(
        "SELECT id FROM owner_plan_subscriptions WHERE status = 'ACTIVE' AND reminder_sent_at IS NULL AND ends_at IS NOT NULL AND ends_at > now() AND ends_at <= now() + interval '7 days' ORDER BY ends_at, id LIMIT $1",
    )
    .bind(batch)
    .fetch_all(pool)
    .await?;
    let mut reminded = 0;
    for id in ids {
        let mut tx = pool.begin().await?;
        let row: Option<(String, String, String, String, String, chrono::DateTime<chrono::Utc>)> = sqlx::query_as(
            r#"SELECT s.city_id, s.owner_id, p.name_en, p.name_fr, o.display_name, s.ends_at
               FROM owner_plan_subscriptions s JOIN plans p ON p.id = s.plan_id JOIN owners o ON o.id = s.owner_id
               WHERE s.id = $1 AND s.status = 'ACTIVE' AND s.reminder_sent_at IS NULL AND s.ends_at > now() FOR UPDATE OF s"#,
        )
        .bind(&id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some((city_code, owner_id, plan_en, plan_fr, owner_name, ends_at)) = row else {
            continue;
        };
        let city = City::from_code(&city_code)?;
        sqlx::query("UPDATE owner_plan_subscriptions SET reminder_sent_at = now(), updated_at = now() WHERE id = $1 AND reminder_sent_at IS NULL")
            .bind(&id)
            .execute(&mut *tx)
            .await?;
        let owner_user = super::events::owner_user(&mut tx, &owner_id).await?;
        outbox::enqueue(&mut tx, city, "plan_subscription", &id, "plan.subscription_expiring", json!({
            "subscriptionId": id,
            "ownerId": owner_id,
            "ownerUserId": owner_user,
            "ownerName": owner_name,
            "planName": plan_en,
            "planNameFr": plan_fr,
            "expiresAt": ends_at.to_rfc3339(),
        }))
        .await?;
        tx.commit().await?;
        reminded += 1;
    }
    Ok(reminded)
}
