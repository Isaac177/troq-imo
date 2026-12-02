use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::PgPool;

use super::types::ActivityRow;

const SCOPE: &str = r#"a.city_id = $1 AND (
    (a.resource_type = 'property' AND a.resource_id = $2)
    OR (a.resource_type = 'property_revision' AND a.resource_id IN (SELECT id FROM stay_property_revisions WHERE "propertyId" = $2))
    OR (a.resource_type = 'offer' AND a.resource_id IN (SELECT id FROM listings WHERE property_id = $2))
)"#;

pub async fn list(pool: &PgPool, city: &str, property_id: &str, page: PageRequest) -> Result<(Vec<ActivityRow>, i64)> {
    let total: i64 = sqlx::query_scalar(&format!("SELECT COUNT(*) FROM kernel_audit_records a WHERE {SCOPE}"))
        .bind(city)
        .bind(property_id)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, ActivityRow>(&format!(
        "SELECT a.id, a.action, a.resource_type, a.resource_id, a.actor_user_id, a.reason, a.created_at
         FROM kernel_audit_records a WHERE {SCOPE} ORDER BY a.created_at DESC, a.id LIMIT $3 OFFSET $4"
    ))
    .bind(city)
    .bind(property_id)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}
