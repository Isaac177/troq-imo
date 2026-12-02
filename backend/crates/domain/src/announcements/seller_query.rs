use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use serde_json::{json, Value};
use sqlx::{PgPool, Postgres, Transaction};

use super::seller_view::SellerRow;

const FOLLOWER_NOTICE_LIMIT: i64 = 500;

const SELLER_SELECT: &str = r#"SELECT h.id, h.display_name, h.kind, h.city_id AS city, h.created_at AS member_since,
    EXISTS (SELECT 1 FROM stay_properties p WHERE p."operatorId" = h.id AND p."verificationStatus" = 'VERIFIED') AS verified,
    (SELECT COUNT(*) FROM listings o WHERE o.owner_id = h.id AND o.city_id = h.city_id AND o.status = 'LIVE') AS live_offers,
    (SELECT COUNT(*) FROM owner_followers f WHERE f.owner_id = h.id) AS followers,
    h.whatsapp_number AS whatsapp, h.logo_key AS logo_key"#;

pub async fn profile(pool: &PgPool, city: City, owner_id: &str) -> Result<Option<SellerRow>> {
    let sql = format!("{SELLER_SELECT} FROM owners h WHERE h.id = $1 AND h.city_id = $2 AND h.status = 'ACTIVE'");
    Ok(sqlx::query_as::<_, SellerRow>(&sql)
        .bind(owner_id)
        .bind(city.code())
        .fetch_optional(pool)
        .await?)
}

pub async fn following(pool: &PgPool, user_id: &str, page: PageRequest) -> Result<(Vec<SellerRow>, i64)> {
    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM owner_followers f JOIN owners h ON h.id = f.owner_id WHERE f.user_id = $1 AND h.status = 'ACTIVE'",
    )
    .bind(user_id)
    .fetch_one(pool)
    .await?;
    let sql = format!("{SELLER_SELECT} FROM owner_followers fo JOIN owners h ON h.id = fo.owner_id WHERE fo.user_id = $1 AND h.status = 'ACTIVE' ORDER BY fo.created_at DESC, h.id LIMIT $2 OFFSET $3");
    let rows = sqlx::query_as::<_, SellerRow>(&sql)
        .bind(user_id)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

pub async fn whatsapp(pool: &PgPool, owner_id: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar("SELECT whatsapp_number FROM owners WHERE id = $1 AND status = 'ACTIVE'")
        .bind(owner_id)
        .fetch_optional(pool)
        .await?
        .flatten())
}

pub async fn is_following(pool: &PgPool, user_id: &str, owner_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM owner_followers WHERE user_id = $1 AND owner_id = $2)",
    )
    .bind(user_id)
    .bind(owner_id)
    .fetch_one(pool)
    .await?)
}

pub async fn follower_count(pool: &PgPool, owner_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT COUNT(*) FROM owner_followers WHERE owner_id = $1")
        .bind(owner_id)
        .fetch_one(pool)
        .await?)
}

pub async fn add_follow(pool: &PgPool, user_id: &str, owner_id: &str) -> Result<()> {
    sqlx::query("INSERT INTO owner_followers (user_id, owner_id) VALUES ($1, $2) ON CONFLICT DO NOTHING")
        .bind(user_id)
        .bind(owner_id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn remove_follow(pool: &PgPool, user_id: &str, owner_id: &str) -> Result<()> {
    sqlx::query("DELETE FROM owner_followers WHERE user_id = $1 AND owner_id = $2")
        .bind(user_id)
        .bind(owner_id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn attach_followers(
    tx: &mut Transaction<'_, Postgres>,
    owner_id: &str,
    data: &mut Value,
) -> Result<()> {
    let owner_user = data.get("ownerUserId").and_then(Value::as_str).map(str::to_string);
    let followers: Vec<String> = sqlx::query_scalar(
        "SELECT f.user_id FROM owner_followers f JOIN identity_users u ON u.id = f.user_id AND u.status = 'ACTIVE' WHERE f.owner_id = $1 AND ($2::text IS NULL OR f.user_id <> $2) ORDER BY f.created_at LIMIT $3",
    )
    .bind(owner_id)
    .bind(owner_user.as_deref())
    .bind(FOLLOWER_NOTICE_LIMIT)
    .fetch_all(&mut **tx)
    .await?;
    let name: Option<String> = sqlx::query_scalar("SELECT display_name FROM owners WHERE id = $1")
        .bind(owner_id)
        .fetch_optional(&mut **tx)
        .await?;
    if let Some(object) = data.as_object_mut() {
        object.insert("followerUserIds".to_string(), json!(followers));
        object.insert("ownerName".to_string(), json!(name.unwrap_or_default()));
    }
    Ok(())
}
