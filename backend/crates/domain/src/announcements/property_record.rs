use kernel::city::City;
use kernel::error::Result;
use sqlx::{PgPool, Postgres, Transaction};

#[derive(Debug, sqlx::FromRow)]
pub struct PropertyRecord {
    pub id: String,
    pub owner_id: String,
    pub status: String,
}

pub async fn property(
    pool: &PgPool,
    property_id: &str,
    city: City,
) -> Result<Option<PropertyRecord>> {
    Ok(sqlx::query_as::<_, PropertyRecord>(
        r#"SELECT id, "operatorId" AS owner_id, status FROM assets WHERE id = $1 AND city_id = $2"#,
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
        r#"SELECT id, "operatorId" AS owner_id, status FROM assets WHERE id = $1 AND city_id = $2"#,
    )
    .bind(property_id)
    .bind(city.code())
    .fetch_optional(&mut **tx)
    .await?)
}
