use kernel::error::Result;
use sqlx::{PgPool, Postgres, Transaction};

use super::features::StandaloneFeatures;

pub async fn property_type_active(pool: &PgPool, code: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM property_types WHERE code = $1 AND active)",
    )
    .bind(code)
    .fetch_one(pool)
    .await?)
}

#[derive(sqlx::FromRow)]
struct StoredFeaturesRow {
    property_type: Option<String>,
    neighborhood: String,
    address_line: String,
    latitude: Option<f64>,
    longitude: Option<f64>,
    amenities: serde_json::Value,
    house_rules_en: String,
    house_rules_fr: String,
    pets_policy: Option<String>,
    smoking_policy: Option<String>,
}

pub async fn stored_features(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
) -> Result<StandaloneFeatures> {
    let row = sqlx::query_as::<_, StoredFeaturesRow>(
        r#"SELECT property_type, neighborhood, address_line, latitude::float8 AS latitude,
           longitude::float8 AS longitude, amenities, house_rules_en, house_rules_fr,
           pets_policy, smoking_policy
           FROM offers WHERE id = $1"#,
    )
    .bind(offer_id)
    .fetch_one(&mut **tx)
    .await?;
    Ok(StandaloneFeatures {
        property_type: row.property_type,
        neighborhood: row.neighborhood,
        address_line: row.address_line,
        coordinates: row.latitude.zip(row.longitude),
        amenities: serde_json::from_value(row.amenities).unwrap_or_default(),
        house_rules_en: row.house_rules_en,
        house_rules_fr: row.house_rules_fr,
        pets_policy: row.pets_policy,
        smoking_policy: row.smoking_policy,
    })
}
