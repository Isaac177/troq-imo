use kernel::auth::Actor;
use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::permissions::names::OFFERS_READ;

use super::service_scope::owned_offer;
use crate::properties::media::PhotoSource;

pub async fn offer_photo_sources(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    limit: i64,
) -> Result<Vec<PhotoSource>> {
    owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    Ok(sqlx::query_as::<_, PhotoSource>(
        "SELECT id, alt_en, alt_fr, file_name, mime_type, storage_key
         FROM listing_media WHERE listing_id = $1 AND status = 'READY' AND storage_key IS NOT NULL
         ORDER BY is_cover DESC, position, created_at, id LIMIT $2",
    )
    .bind(offer_id)
    .bind(limit)
    .fetch_all(kernel.db.pool())
    .await?)
}
