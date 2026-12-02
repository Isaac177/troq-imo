use std::collections::HashMap;

use kernel::error::Result;
use kernel::storage::Storage;
use serde_json::Value;
use sqlx::PgPool;

use crate::announcements::media_urls::card_urls;

pub async fn urls(pool: &PgPool, storage: &Storage, ids: &[String]) -> Result<HashMap<String, String>> {
    if ids.is_empty() {
        return Ok(HashMap::new());
    }
    let rows = sqlx::query_as::<_, (String, Option<String>, Value)>(
        r#"SELECT DISTINCT ON (m.listing_id) m.listing_id, m.storage_key, m.derivatives
           FROM listing_media m
           WHERE m.listing_id = ANY($1) AND m.status = 'READY'
             AND (m.storage_key IS NOT NULL OR m.derivatives <> '{}'::jsonb)
           ORDER BY m.listing_id, m.is_cover DESC, m.position, m.id"#,
    )
    .bind(ids.to_vec())
    .fetch_all(pool)
    .await?;
    Ok(card_urls(storage, rows).await)
}
