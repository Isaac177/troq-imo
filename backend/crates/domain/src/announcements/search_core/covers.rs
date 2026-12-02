use std::collections::HashMap;

use futures::future::join_all;
use kernel::error::Result;
use kernel::storage::Storage;
use sqlx::PgPool;

use crate::properties::media::image_url;

pub async fn urls(pool: &PgPool, storage: &Storage, ids: &[String]) -> Result<HashMap<String, String>> {
    if ids.is_empty() {
        return Ok(HashMap::new());
    }
    let keys = sqlx::query_as::<_, (String, String)>(
        r#"SELECT DISTINCT ON (m.listing_id) m.listing_id, m.storage_key
           FROM listing_media m
           WHERE m.listing_id = ANY($1) AND m.status = 'READY' AND m.storage_key IS NOT NULL
           ORDER BY m.listing_id, m.is_cover DESC, m.position, m.id"#,
    )
    .bind(ids.to_vec())
    .fetch_all(pool)
    .await?;
    let signed = join_all(keys.into_iter().map(|(id, key)| async move {
        match image_url(storage, &key).await {
            Ok(url) => Some((id, url)),
            Err(error) => {
                tracing::warn!(error = %error, "listing cover url unavailable");
                None
            }
        }
    }))
    .await;
    Ok(signed.into_iter().flatten().collect())
}
