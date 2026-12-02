use sqlx::PgPool;

use super::jobs;
use super::quota;

static MIGRATOR: sqlx::migrate::Migrator = sqlx::migrate!("../../migrations");

const OWNER: &str = "seed-owner-plan-test";

async fn prepare(pool: &PgPool) {
    sqlx::query("INSERT INTO owners (id, city_id, display_name, kind, status) VALUES ($1, 'GOMA', 'Plan Test Owner', 'BUSINESS', 'ACTIVE')")
        .bind(OWNER)
        .execute(pool)
        .await
        .unwrap();
}

async fn offer(pool: &PgPool, suffix: &str, status: &str) {
    let property = format!("seed-prop-plan-test-{suffix}");
    sqlx::query(r#"INSERT INTO assets (id, city_id, "operatorId", timezone, status, "nameEn", "nameFr") VALUES ($1, 'GOMA', $2, 'Africa/Lubumbashi', 'DRAFT', 'Plot', 'Parcelle')"#)
        .bind(&property)
        .bind(OWNER)
        .execute(pool)
        .await
        .unwrap();
    sqlx::query(
        "INSERT INTO listings (id, city_id, owner_id, property_id, listing_type, status, price_cdf, price_period, category_id, expires_at) VALUES ($1, 'GOMA', $2, $3, 'SELL', $4, 1000, 'ONE_TIME', 'cat-real-estate', CASE WHEN $4 = 'LIVE' THEN now() + interval '10 days' ELSE NULL END)",
    )
    .bind(format!("seed-offer-plan-test-{suffix}"))
    .bind(OWNER)
    .bind(&property)
    .bind(status)
    .execute(pool)
    .await
    .unwrap();
}

async fn subscribe(pool: &PgPool, plan: &str, ends_in: &str) {
    sqlx::query("INSERT INTO owner_plan_subscriptions (id, city_id, owner_id, plan_id, status, started_at, ends_at) VALUES ($1, 'GOMA', $2, $3, 'ACTIVE', now() - interval '20 days', now() + $4::interval)")
        .bind(format!("seed-sub-plan-test-{plan}"))
        .bind(OWNER)
        .bind(plan)
        .bind(ends_in)
        .execute(pool)
        .await
        .unwrap();
}

async fn can_activate(pool: &PgPool) -> bool {
    let mut tx = pool.begin().await.unwrap();
    let result = quota::ensure_can_activate(&mut tx, OWNER).await;
    tx.rollback().await.unwrap();
    result.is_ok()
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn the_free_plan_allows_one_active_offer(pool: PgPool) {
    prepare(&pool).await;
    offer(&pool, "a", "DRAFT").await;
    assert!(can_activate(&pool).await);
    offer(&pool, "b", "PENDING").await;
    assert!(!can_activate(&pool).await);
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn live_and_paused_offers_count_but_drafts_and_removed_do_not(pool: PgPool) {
    prepare(&pool).await;
    offer(&pool, "a", "REMOVED").await;
    offer(&pool, "b", "DRAFT").await;
    offer(&pool, "c", "EXPIRED").await;
    assert!(can_activate(&pool).await);
    offer(&pool, "d", "PAUSED").await;
    assert!(!can_activate(&pool).await);
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn a_paid_plan_raises_the_limit(pool: PgPool) {
    prepare(&pool).await;
    sqlx::query("INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days) VALUES ('seed-plan-test-three', 'three', 'Three', 'Trois', 3, 1000, 30)")
        .execute(&pool)
        .await
        .unwrap();
    subscribe(&pool, "seed-plan-test-three", "10 days").await;
    offer(&pool, "a", "LIVE").await;
    offer(&pool, "b", "PENDING").await;
    assert!(can_activate(&pool).await);
    offer(&pool, "c", "PAUSED").await;
    assert!(!can_activate(&pool).await);
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn an_ended_subscription_falls_back_to_the_free_plan(pool: PgPool) {
    prepare(&pool).await;
    sqlx::query("INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days) VALUES ('seed-plan-test-three', 'three', 'Three', 'Trois', 3, 1000, 30)")
        .execute(&pool)
        .await
        .unwrap();
    subscribe(&pool, "seed-plan-test-three", "-1 day").await;
    offer(&pool, "a", "LIVE").await;
    assert!(!can_activate(&pool).await);
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn only_one_pending_payment_is_allowed_per_owner(pool: PgPool) {
    prepare(&pool).await;
    sqlx::query("INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days) VALUES ('seed-plan-test-three', 'three', 'Three', 'Trois', 3, 1000, 30)")
        .execute(&pool)
        .await
        .unwrap();
    let insert = |id: &'static str, number: i64| {
        let pool = pool.clone();
        async move {
            sqlx::query("INSERT INTO plan_payments (id, city_id, owner_id, plan_id, amount_cdf, status, payment_ref, requested_by, record_number) VALUES ($1, 'GOMA', $2, 'seed-plan-test-three', 1000, 'PENDING', 'ref', 'seed-user', $3)")
                .bind(id)
                .bind(OWNER)
                .bind(number)
                .execute(&pool)
                .await
        }
    };
    assert!(insert("seed-pay-test-1", 1).await.is_ok());
    assert!(insert("seed-pay-test-2", 2).await.is_err());
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn only_one_subscription_can_be_active(pool: PgPool) {
    prepare(&pool).await;
    sqlx::query("INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days) VALUES ('seed-plan-test-three', 'three', 'Three', 'Trois', 3, 1000, 30), ('seed-plan-test-five', 'five', 'Five', 'Cinq', 5, 2000, 30)")
        .execute(&pool)
        .await
        .unwrap();
    subscribe(&pool, "seed-plan-test-three", "10 days").await;
    let second = sqlx::query("INSERT INTO owner_plan_subscriptions (id, city_id, owner_id, plan_id, status, ends_at) VALUES ('seed-sub-plan-test-dup', 'GOMA', $1, 'seed-plan-test-five', 'ACTIVE', now() + interval '10 days')")
        .bind(OWNER)
        .execute(&pool)
        .await;
    assert!(second.is_err());
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn the_free_plan_row_exists_and_cannot_be_duplicated(pool: PgPool) {
    let free: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM plans WHERE is_free").fetch_one(&pool).await.unwrap();
    assert_eq!(free, 1);
    let second = sqlx::query("INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, is_free) VALUES ('seed-plan-test-free2', 'free2', 'F', 'F', 1, 0, true)")
        .execute(&pool)
        .await;
    assert!(second.is_err());
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn an_approved_payment_needs_a_reference_and_decider(pool: PgPool) {
    prepare(&pool).await;
    sqlx::query("INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days) VALUES ('seed-plan-test-three', 'three', 'Three', 'Trois', 3, 1000, 30)")
        .execute(&pool)
        .await
        .unwrap();
    let bad = sqlx::query("INSERT INTO plan_payments (id, city_id, owner_id, plan_id, amount_cdf, status, requested_by, record_number) VALUES ('seed-pay-test-bad', 'GOMA', $1, 'seed-plan-test-three', 1000, 'APPROVED', 'seed-user', 1)")
        .bind(OWNER)
        .execute(&pool)
        .await;
    assert!(bad.is_err());
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn the_expiry_job_ends_due_subscriptions_only(pool: PgPool) {
    prepare(&pool).await;
    sqlx::query("INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days) VALUES ('seed-plan-test-three', 'three', 'Three', 'Trois', 3, 1000, 30)")
        .execute(&pool)
        .await
        .unwrap();
    subscribe(&pool, "seed-plan-test-three", "10 days").await;
    sqlx::query("UPDATE owner_plan_subscriptions SET ends_at = now() - interval '1 minute' WHERE owner_id = $1")
        .bind(OWNER)
        .execute(&pool)
        .await
        .unwrap();
    assert_eq!(jobs::expire_on(&pool, 10).await.unwrap(), 1);
    assert_eq!(jobs::expire_on(&pool, 10).await.unwrap(), 0);
    let status: String = sqlx::query_scalar("SELECT status FROM owner_plan_subscriptions WHERE owner_id = $1")
        .bind(OWNER)
        .fetch_one(&pool)
        .await
        .unwrap();
    assert_eq!(status, "EXPIRED");
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn the_reminder_job_fires_once_inside_the_last_seven_days(pool: PgPool) {
    prepare(&pool).await;
    sqlx::query("INSERT INTO plans (id, code, name_en, name_fr, active_offer_limit, price_cdf, period_days) VALUES ('seed-plan-test-three', 'three', 'Three', 'Trois', 3, 1000, 30)")
        .execute(&pool)
        .await
        .unwrap();
    subscribe(&pool, "seed-plan-test-three", "3 days").await;
    assert_eq!(jobs::remind_on(&pool, 10).await.unwrap(), 1);
    assert_eq!(jobs::remind_on(&pool, 10).await.unwrap(), 0);
}
