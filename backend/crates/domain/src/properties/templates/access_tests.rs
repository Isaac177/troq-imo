use kernel::City;
use sqlx::PgPool;

use super::access::ensure_owner_city;

static MIGRATOR: sqlx::migrate::Migrator = sqlx::migrate!("../../migrations");

#[sqlx::test(migrator = "MIGRATOR")]
async fn template_owner_must_belong_to_requested_city(pool: PgPool) {
    sqlx::query("INSERT INTO owners (id, city_id, display_name, kind) VALUES ('seed-owner-cross-city', 'KIN', 'River Rooms', 'BUSINESS')")
        .execute(&pool)
        .await
        .unwrap();
    let mut tx = pool.begin().await.unwrap();
    assert!(ensure_owner_city(&mut tx, "seed-owner-cross-city", City::KIN).await.is_ok());
    let error = ensure_owner_city(&mut tx, "seed-owner-cross-city", City::GOMA).await.unwrap_err();
    assert_eq!(error.code().as_str(), "OWNER_NOT_FOUND");
    let missing = ensure_owner_city(&mut tx, "seed-owner-missing", City::KIN).await.unwrap_err();
    assert_eq!(missing.code().as_str(), "OWNER_NOT_FOUND");
    tx.rollback().await.unwrap();
}
