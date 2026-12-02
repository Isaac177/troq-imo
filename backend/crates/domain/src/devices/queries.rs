use kernel::error::Result;
use serde_json::Value;
use sqlx::PgPool;

use super::types::{DeviceOfferRef, DeviceRow, ValidDevice};

pub const FAVORITES_LIMIT: i64 = 500;
pub const VIEWS_LIMIT: i64 = 500;

pub enum Added {
    Added,
    Exists,
    Full,
}

pub async fn touch(pool: &PgPool, id: &str, device: &ValidDevice, city: &str) -> Result<Option<DeviceRow>> {
    Ok(sqlx::query_as::<_, DeviceRow>(
        r#"UPDATE devices SET last_seen_at = now(), city_id = $2, platform = $3,
               locale = COALESCE($4, locale), timezone = COALESCE($5, timezone),
               app_version = COALESCE($6, app_version), device_kind = COALESCE($7, device_kind)
           WHERE id = $1 RETURNING id, platform, preferences, user_id"#,
    )
    .bind(id)
    .bind(city)
    .bind(device.platform)
    .bind(device.locale.as_deref())
    .bind(device.timezone.as_deref())
    .bind(device.app_version.as_deref())
    .bind(device.device_kind)
    .fetch_optional(pool)
    .await?)
}

pub async fn insert(pool: &PgPool, id: &str, device: &ValidDevice, city: &str) -> Result<DeviceRow> {
    Ok(sqlx::query_as::<_, DeviceRow>(
        r#"INSERT INTO devices (id, platform, city_id, locale, timezone, app_version, device_kind)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id, platform, preferences, user_id"#,
    )
    .bind(id)
    .bind(device.platform)
    .bind(city)
    .bind(device.locale.as_deref())
    .bind(device.timezone.as_deref())
    .bind(device.app_version.as_deref())
    .bind(device.device_kind)
    .fetch_one(pool)
    .await?)
}

pub async fn find(pool: &PgPool, id: &str) -> Result<Option<DeviceRow>> {
    Ok(sqlx::query_as::<_, DeviceRow>("SELECT id, platform, preferences, user_id FROM devices WHERE id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await?)
}

pub async fn set_push_token(pool: &PgPool, id: &str, token: &str) -> Result<()> {
    let mut tx = pool.begin().await?;
    sqlx::query("UPDATE devices SET push_token = NULL, push_token_updated_at = NULL WHERE push_token = $1 AND id <> $2")
        .bind(token)
        .bind(id)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE devices SET push_token = $1, push_token_updated_at = now() WHERE id = $2")
        .bind(token)
        .bind(id)
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;
    Ok(())
}

pub async fn merge_preferences(pool: &PgPool, id: &str, preferences: &Value) -> Result<Value> {
    Ok(sqlx::query_scalar::<_, Value>(
        "UPDATE devices SET preferences = jsonb_strip_nulls(preferences || $2::jsonb), last_seen_at = now() WHERE id = $1 RETURNING preferences",
    )
    .bind(id)
    .bind(preferences)
    .fetch_one(pool)
    .await?)
}

pub async fn offer_exists(pool: &PgPool, offer_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar::<_, bool>("SELECT EXISTS (SELECT 1 FROM listings WHERE id = $1)")
        .bind(offer_id)
        .fetch_one(pool)
        .await?)
}

pub async fn add_favorite(pool: &PgPool, device_id: &str, offer_id: &str) -> Result<Added> {
    let exists = sqlx::query_scalar::<_, bool>("SELECT EXISTS (SELECT 1 FROM device_favorites WHERE device_id = $1 AND listing_id = $2)")
        .bind(device_id)
        .bind(offer_id)
        .fetch_one(pool)
        .await?;
    if exists {
        return Ok(Added::Exists);
    }
    let inserted = sqlx::query(
        r#"INSERT INTO device_favorites (device_id, listing_id)
           SELECT $1::text, $2::text WHERE (SELECT COUNT(*) FROM device_favorites WHERE device_id = $1) < $3::bigint
           ON CONFLICT DO NOTHING"#,
    )
    .bind(device_id)
    .bind(offer_id)
    .bind(FAVORITES_LIMIT)
    .execute(pool)
    .await?
    .rows_affected();
    Ok(if inserted > 0 { Added::Added } else { Added::Full })
}

pub async fn remove_favorite(pool: &PgPool, device_id: &str, offer_id: &str) -> Result<()> {
    sqlx::query("DELETE FROM device_favorites WHERE device_id = $1 AND listing_id = $2")
        .bind(device_id)
        .bind(offer_id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn favorite_count(pool: &PgPool, device_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM device_favorites WHERE device_id = $1")
        .bind(device_id)
        .fetch_one(pool)
        .await?)
}

pub async fn list_favorites(pool: &PgPool, device_id: &str, limit: i64, offset: i64) -> Result<Vec<DeviceOfferRef>> {
    Ok(sqlx::query_as::<_, DeviceOfferRef>(
        r#"SELECT f.listing_id, COALESCE(o.listing_type, '') AS offer_kind, o.city_id AS city, listing_title(o, 'en') AS title_en, listing_title(o, 'fr') AS title_fr,
                  (o.status = 'LIVE') AS live, f.created_at AS at, NULL::int AS view_count
           FROM device_favorites f JOIN listings o ON o.id = f.listing_id
           WHERE f.device_id = $1 ORDER BY f.created_at DESC, f.listing_id LIMIT $2 OFFSET $3"#,
    )
    .bind(device_id)
    .bind(limit)
    .bind(offset)
    .fetch_all(pool)
    .await?)
}

pub async fn record_view(pool: &PgPool, device_id: &str, offer_id: &str) -> Result<i32> {
    let count = sqlx::query_scalar::<_, i32>(
        r#"INSERT INTO device_views (device_id, listing_id) VALUES ($1, $2)
           ON CONFLICT (device_id, listing_id)
           DO UPDATE SET view_count = device_views.view_count + 1, last_viewed_at = now()
           RETURNING view_count"#,
    )
    .bind(device_id)
    .bind(offer_id)
    .fetch_one(pool)
    .await?;
    sqlx::query(
        r#"DELETE FROM device_views WHERE device_id = $1 AND listing_id IN (
               SELECT listing_id FROM device_views WHERE device_id = $1 ORDER BY last_viewed_at DESC, listing_id OFFSET $2
           )"#,
    )
    .bind(device_id)
    .bind(VIEWS_LIMIT)
    .execute(pool)
    .await?;
    Ok(count)
}

pub async fn view_count(pool: &PgPool, device_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM device_views WHERE device_id = $1")
        .bind(device_id)
        .fetch_one(pool)
        .await?)
}

pub async fn list_views(pool: &PgPool, device_id: &str, limit: i64, offset: i64) -> Result<Vec<DeviceOfferRef>> {
    Ok(sqlx::query_as::<_, DeviceOfferRef>(
        r#"SELECT v.listing_id, COALESCE(o.listing_type, '') AS offer_kind, o.city_id AS city, listing_title(o, 'en') AS title_en, listing_title(o, 'fr') AS title_fr,
                  (o.status = 'LIVE') AS live, v.last_viewed_at AS at, v.view_count
           FROM device_views v JOIN listings o ON o.id = v.listing_id
           WHERE v.device_id = $1 ORDER BY v.last_viewed_at DESC, v.listing_id LIMIT $2 OFFSET $3"#,
    )
    .bind(device_id)
    .bind(limit)
    .bind(offset)
    .fetch_all(pool)
    .await?)
}

pub async fn link(pool: &PgPool, device_id: &str, user_id: &str) -> Result<bool> {
    let rows = sqlx::query("UPDATE devices SET user_id = $2, linked_at = now() WHERE id = $1")
        .bind(device_id)
        .bind(user_id)
        .execute(pool)
        .await?
        .rows_affected();
    Ok(rows > 0)
}

pub async fn unlink(pool: &PgPool, device_id: &str, user_id: &str) -> Result<bool> {
    let rows = sqlx::query("UPDATE devices SET user_id = NULL, linked_at = NULL WHERE id = $1 AND user_id = $2")
        .bind(device_id)
        .bind(user_id)
        .execute(pool)
        .await?
        .rows_affected();
    Ok(rows > 0)
}
