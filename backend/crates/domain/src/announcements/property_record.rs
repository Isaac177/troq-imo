use kernel::city::City;
use kernel::error::Result;
use sqlx::{PgPool, Postgres, Transaction};

#[derive(Debug, sqlx::FromRow)]
pub struct PropertyRecord {
    pub id: String,
    pub owner_id: String,
    pub status: String,
    pub property_type: Option<String>,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    pub neighborhood: String,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
}

pub async fn property(
    pool: &PgPool,
    property_id: &str,
    city: City,
) -> Result<Option<PropertyRecord>> {
    Ok(sqlx::query_as::<_, PropertyRecord>(
        r#"SELECT id, "operatorId" AS owner_id, status, property_type,
           area_sqm::float8 AS area_sqm, plot_area_sqm::float8 AS plot_area_sqm,
           bedrooms, bathrooms, rooms, document_type,
           neighborhood, "houseRulesEn" AS house_rules_en, "houseRulesFr" AS house_rules_fr,
           "petsPolicy" AS pets_policy, "smokingPolicy" AS smoking_policy
           FROM stay_properties WHERE id = $1 AND city_id = $2"#,
    )
    .bind(property_id)
    .bind(city.code())
    .fetch_optional(pool)
    .await?)
}

pub async fn property_tx(
    tx: &mut Transaction<'_, Postgres>,
    property_id: &str,
    city: City,
) -> Result<Option<PropertyRecord>> {
    Ok(sqlx::query_as::<_, PropertyRecord>(
        r#"SELECT id, "operatorId" AS owner_id, status, property_type,
           area_sqm::float8 AS area_sqm, plot_area_sqm::float8 AS plot_area_sqm,
           bedrooms, bathrooms, rooms, document_type,
           neighborhood, "houseRulesEn" AS house_rules_en, "houseRulesFr" AS house_rules_fr,
           "petsPolicy" AS pets_policy, "smokingPolicy" AS smoking_policy
           FROM stay_properties WHERE id = $1 AND city_id = $2"#,
    )
    .bind(property_id)
    .bind(city.code())
    .fetch_optional(&mut **tx)
    .await?)
}
