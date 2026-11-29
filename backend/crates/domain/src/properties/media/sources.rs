use kernel::auth::Actor;
use kernel::error::Result;
use kernel::permissions::names::PROPERTIES_READ;
use sqlx::PgPool;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct PhotoSource {
    pub id: String,
    pub alt_en: String,
    pub alt_fr: String,
    pub file_name: String,
    pub mime_type: String,
    pub storage_key: String,
}

pub async fn property_photo_sources(pool: &PgPool, actor: &Actor, property_id: &str, limit: i64) -> Result<Vec<PhotoSource>> {
    let property = crate::properties::scope::property_for(pool, actor, property_id, PROPERTIES_READ).await?;
    Ok(sqlx::query_as::<_, PhotoSource>(
        r#"SELECT id, "altEn" AS alt_en, "altFr" AS alt_fr, "fileName" AS file_name, "mimeType" AS mime_type, "storageKey" AS storage_key
           FROM stay_property_media
           WHERE "propertyId" = $1 AND status = 'READY' AND "storageKey" IS NOT NULL
           ORDER BY "isCover" DESC, "sortOrder", "createdAt", id LIMIT $2"#,
    )
    .bind(&property.id)
    .bind(limit)
    .fetch_all(pool)
    .await?)
}
