use kernel::error::Result;
use kernel::ids::new_id;
use sqlx::PgPool;

use super::types::ValidEngagement;

pub async fn is_live(pool: &PgPool, city: &str, offer_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM offers WHERE id = $1 AND city_id = $2 AND status = 'LIVE')",
    )
    .bind(offer_id)
    .bind(city)
    .fetch_one(pool)
    .await?)
}

pub async fn upsert(pool: &PgPool, city: &str, offer_id: &str, input: &ValidEngagement) -> Result<u32> {
    let mut recorded = 0;
    for row in &input.rows {
        sqlx::query(
            "INSERT INTO offer_engagement (id, city_id, offer_id, session_id, visitor_id, event_type, value, source, device)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             ON CONFLICT (offer_id, session_id, event_type)
             DO UPDATE SET value = GREATEST(offer_engagement.value, EXCLUDED.value), updated_at = now()",
        )
        .bind(new_id("eng"))
        .bind(city)
        .bind(offer_id)
        .bind(&input.session_id)
        .bind(&input.visitor_id)
        .bind(row.event_type)
        .bind(row.value)
        .bind(input.source)
        .bind(input.device)
        .execute(pool)
        .await?;
        recorded += 1;
    }
    Ok(recorded)
}
