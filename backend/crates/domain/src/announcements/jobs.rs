use kernel::audit::{self, AuditActor, AuditEntry};
use kernel::city::City;
use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::outbox;
use serde_json::json;

use super::events;
use super::listing_rows::replace_index;

fn system_actor(city: City, name: &str) -> AuditActor {
    AuditActor {
        user_id: kernel::ids::UserId::new(format!("system:{name}")),
        city,
        permissions: Vec::new(),
        request_id: kernel::ids::new_event_id(),
    }
}

pub async fn expire_offers(kernel: &Kernel, batch: i64) -> Result<usize> {
    let pool = kernel.db.pool();
    let ids: Vec<String> = sqlx::query_scalar(
        "SELECT id FROM listings WHERE status = 'LIVE' AND expires_at IS NOT NULL AND expires_at <= now() ORDER BY expires_at, id LIMIT $1",
    )
    .bind(batch)
    .fetch_all(pool)
    .await?;
    let mut expired = 0;
    for id in ids {
        let mut tx = pool.begin().await?;
        let row: Option<(String, String, String, String)> = sqlx::query_as(
            "SELECT city_id, owner_id, listing_title(listings, 'en'), listing_title(listings, 'fr') FROM listings WHERE id = $1 AND status = 'LIVE' AND expires_at IS NOT NULL AND expires_at <= now() FOR UPDATE",
        )
        .bind(&id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some((city_code, owner_id, title_en, title_fr)) = row else {
            continue;
        };
        let city = City::from_code(&city_code)?;
        sqlx::query(
            "UPDATE listings SET status = 'EXPIRED', version = version + 1, updated_at = now() WHERE id = $1",
        )
        .bind(&id)
        .execute(&mut *tx)
        .await?;
        replace_index(&mut tx, &id).await?;
        audit::record(
            &mut tx,
            &system_actor(city, "offer-expiry"),
            AuditEntry {
                action: "offer.expired",
                resource_type: "offer",
                resource_id: &id,
                reason: None,
                change: json!({ "from": "LIVE", "to": "EXPIRED" }),
            },
        )
        .await?;
        let owner_user = events::owner_user(&mut tx, &owner_id).await?;
        outbox::enqueue(
            &mut tx,
            city,
            "offer",
            &id,
            "offer.expired",
            events::offer_data(&id, &owner_id, owner_user, &title_en, &title_fr),
        )
        .await?;
        tx.commit().await?;
        expired += 1;
    }
    Ok(expired)
}

pub async fn remind_expiring(kernel: &Kernel, batch: i64) -> Result<usize> {
    let pool = kernel.db.pool();
    let ids: Vec<String> = sqlx::query_scalar(
        "SELECT id FROM listings WHERE status = 'LIVE' AND reminder_sent_at IS NULL AND expires_at IS NOT NULL AND expires_at > now() AND expires_at <= now() + interval '7 days' ORDER BY expires_at, id LIMIT $1",
    )
    .bind(batch)
    .fetch_all(pool)
    .await?;
    let mut reminded = 0;
    for id in ids {
        let mut tx = pool.begin().await?;
        let row: Option<(String, String, String, String, chrono::DateTime<chrono::Utc>)> = sqlx::query_as(
            "SELECT city_id, owner_id, listing_title(listings, 'en'), listing_title(listings, 'fr'), expires_at FROM listings WHERE id = $1 AND status = 'LIVE' AND reminder_sent_at IS NULL AND expires_at > now() FOR UPDATE",
        )
        .bind(&id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some((city_code, owner_id, title_en, title_fr, expires_at)) = row else {
            continue;
        };
        let city = City::from_code(&city_code)?;
        let expires_text = expires_at.to_rfc3339();
        sqlx::query(
            "UPDATE listings SET reminder_sent_at = now() WHERE id = $1 AND reminder_sent_at IS NULL",
        )
        .bind(&id)
        .execute(&mut *tx)
        .await?;
        audit::record(
            &mut tx,
            &system_actor(city, "offer-reminder"),
            AuditEntry {
                action: "offer.reminder_sent",
                resource_type: "offer",
                resource_id: &id,
                reason: None,
                change: json!({ "expiresAt": expires_text }),
            },
        )
        .await?;
        let owner_user = events::owner_user(&mut tx, &owner_id).await?;
        let mut data = events::offer_data(&id, &owner_id, owner_user, &title_en, &title_fr);
        if let Some(object) = data.as_object_mut() {
            object.insert("expiresAt".to_string(), json!(expires_text));
        }
        outbox::enqueue(&mut tx, city, "offer", &id, "offer.expiring", data).await?;
        tx.commit().await?;
        reminded += 1;
    }
    Ok(reminded)
}
