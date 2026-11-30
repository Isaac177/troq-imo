use kernel::error::Result;
use sqlx::{Postgres, Transaction};

pub async fn property_photos(
    tx: &mut Transaction<'_, Postgres>,
    property_id: Option<&str>,
    ids: &[String],
) -> Result<Vec<(String, String, String, String, String, i32, String)>> {
    let Some(property_id) = property_id else {
        return Ok(Vec::new());
    };
    Ok(sqlx::query_as(
        r#"SELECT id, "altEn", "altFr", "fileName", "mimeType", "sizeBytes", "storageKey"
           FROM stay_property_media
           WHERE "propertyId" = $1 AND status = 'READY' AND "storageKey" IS NOT NULL AND id = ANY($2)
           ORDER BY "sortOrder", "createdAt", id"#,
    )
    .bind(property_id)
    .bind(ids.to_vec())
    .fetch_all(&mut **tx)
    .await?)
}
