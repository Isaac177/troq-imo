use std::collections::HashMap;

use kernel::error::Result;
use sqlx::PgPool;

async fn listings_have_category(pool: &PgPool) -> Result<bool> {
    let found = sqlx::query_scalar::<_, bool>(
        r#"SELECT EXISTS (
               SELECT 1 FROM information_schema.columns
               WHERE table_schema = current_schema() AND table_name = 'listings' AND column_name = 'category_id')"#,
    )
    .fetch_one(pool)
    .await?;
    Ok(found)
}

pub async fn live_by_category(pool: &PgPool, city: &str) -> Result<HashMap<String, i64>> {
    if !listings_have_category(pool).await? {
        return Ok(HashMap::new());
    }
    let rows = sqlx::query_as::<_, (String, i64)>(
        "SELECT category_id, count(*) FROM listings WHERE city_id = $1 AND status = 'LIVE' AND category_id IS NOT NULL GROUP BY category_id",
    )
    .bind(city)
    .fetch_all(pool)
    .await?;
    Ok(rows.into_iter().collect())
}
