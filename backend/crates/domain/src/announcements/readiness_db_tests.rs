use kernel::city::City;
use sqlx::PgPool;

use super::{query_owner, readiness, service};

static MIGRATOR: sqlx::migrate::Migrator = sqlx::migrate!("../../migrations");

async fn seed(pool: &PgPool) {
    sqlx::query("INSERT INTO owners (id, city_id, display_name, kind, status) VALUES ('seed-owner-ready', 'GOMA', 'Ready Owner', 'BUSINESS', 'ACTIVE')")
        .execute(pool).await.unwrap();
    sqlx::query(r#"INSERT INTO stay_properties (id, city_id, "operatorId", timezone, status, "nameEn", "nameFr", property_type) VALUES ('seed-property-ready', 'GOMA', 'seed-owner-ready', 'Africa/Lubumbashi', 'DRAFT', 'Plot', 'Terrain', 'PLOT')"#)
        .execute(pool).await.unwrap();
    sqlx::query("INSERT INTO offers (id, city_id, owner_id, property_id, offer_kind, status, title_en, title_fr, description_en, description_fr, price_cdf, price_period, plot_area_sqm) VALUES ('seed-offer-ready', 'GOMA', 'seed-owner-ready', 'seed-property-ready', 'sale', 'PAUSED', 'Land for sale', 'Terrain à vendre', 'Flat plot', 'Terrain plat', 1000, 'ONE_TIME', 500)")
        .execute(pool).await.unwrap();
    sqlx::query("INSERT INTO offer_media (id, offer_id, position, is_cover, storage_key, file_name, mime_type) VALUES ('seed-photo-ready', 'seed-offer-ready', 1, true, 'goma/offer/photo.jpg', 'photo.jpg', 'image/jpeg')")
        .execute(pool).await.unwrap();
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn readiness_enforces_the_property_type_catalog_on_offer_fields(pool: PgPool) {
    seed(&pool).await;
    let mut tx = pool.begin().await.unwrap();
    let offer = query_owner::lock(&mut tx, "seed-offer-ready")
        .await
        .unwrap()
        .unwrap();
    assert!(readiness::ensure_offer_ready(&mut tx, &offer, City::GOMA)
        .await
        .is_ok());
    sqlx::query("UPDATE offers SET plot_area_sqm = NULL WHERE id = 'seed-offer-ready'")
        .execute(&mut *tx)
        .await
        .unwrap();
    let offer = query_owner::lock(&mut tx, "seed-offer-ready")
        .await
        .unwrap()
        .unwrap();
    let error = readiness::ensure_offer_ready(&mut tx, &offer, City::GOMA)
        .await
        .unwrap_err();
    assert_eq!(
        error.code().as_str(),
        "PROPERTY_TYPE_REQUIRED_FIELD_MISSING"
    );
    sqlx::query(
        "UPDATE offers SET plot_area_sqm = 500, bedrooms = 2 WHERE id = 'seed-offer-ready'",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    let offer = query_owner::lock(&mut tx, "seed-offer-ready")
        .await
        .unwrap()
        .unwrap();
    let error = readiness::ensure_offer_ready(&mut tx, &offer, City::GOMA)
        .await
        .unwrap_err();
    assert_eq!(error.code().as_str(), "PROPERTY_TYPE_FIELD_NOT_ALLOWED");
    tx.rollback().await.unwrap();
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn paused_edit_readiness_checks_updated_data_and_can_roll_back(pool: PgPool) {
    seed(&pool).await;
    let mut tx = pool.begin().await.unwrap();
    sqlx::query(
        "UPDATE offers SET title_en = '', status = 'PENDING' WHERE id = 'seed-offer-ready'",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    let error = service::ensure_updated_ready(&mut tx, "seed-offer-ready", City::GOMA)
        .await
        .unwrap_err();
    assert_eq!(error.code().as_str(), "OFFER_TITLE_REQUIRED");
    tx.rollback().await.unwrap();
    let saved: (String, String) =
        sqlx::query_as("SELECT status, title_en FROM offers WHERE id = 'seed-offer-ready'")
            .fetch_one(&pool)
            .await
            .unwrap();
    assert_eq!(saved, ("PAUSED".to_string(), "Land for sale".to_string()));
}

#[sqlx::test(migrator = "MIGRATOR")]
async fn readiness_requires_a_price_and_descriptions(pool: PgPool) {
    seed(&pool).await;
    let mut tx = pool.begin().await.unwrap();
    sqlx::query("UPDATE offers SET price_cdf = 0 WHERE id = 'seed-offer-ready'")
        .execute(&mut *tx)
        .await
        .unwrap();
    let offer = query_owner::lock(&mut tx, "seed-offer-ready")
        .await
        .unwrap()
        .unwrap();
    let error = readiness::ensure_offer_ready(&mut tx, &offer, City::GOMA)
        .await
        .unwrap_err();
    assert_eq!(error.code().as_str(), "OFFER_PRICE_REQUIRED");
    sqlx::query(
        "UPDATE offers SET price_cdf = 1000, description_fr = '' WHERE id = 'seed-offer-ready'",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    let offer = query_owner::lock(&mut tx, "seed-offer-ready")
        .await
        .unwrap()
        .unwrap();
    let error = readiness::ensure_offer_ready(&mut tx, &offer, City::GOMA)
        .await
        .unwrap_err();
    assert_eq!(error.code().as_str(), "OFFER_DESCRIPTION_REQUIRED");
    tx.rollback().await.unwrap();
}
