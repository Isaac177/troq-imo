use chrono::{DateTime, Utc};
use kernel::error::{codes, Error, Result};
use serde::Serialize;
use sqlx::PgPool;
use utoipa::ToSchema;

#[derive(Debug, sqlx::FromRow)]
struct AccountRow {
    id: String,
    first_name: Option<String>,
    last_name: Option<String>,
    email: Option<String>,
    phone: Option<String>,
    email_verified: bool,
    phone_verified: bool,
    city: String,
    preferred_language: String,
    member_since: DateTime<Utc>,
    last_login_at: Option<DateTime<Utc>>,
    following: i64,
    avatar_key: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AccountView {
    pub id: String,
    pub first_name: Option<String>,
    pub last_name: Option<String>,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub email_verified: bool,
    pub phone_verified: bool,
    pub city: String,
    pub preferred_language: String,
    pub member_since: DateTime<Utc>,
    pub last_login_at: Option<DateTime<Utc>>,
    pub following: i64,
    pub primary_owners: Vec<String>,
    pub retention_months: i32,
    pub avatar_url: Option<String>,
}

pub const RETENTION_MONTHS: i32 = 6;

pub async fn primary_owner_names(pool: &PgPool, user_id: &str) -> Result<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT h.display_name FROM owner_members m JOIN owners h ON h.id = m.owner_id WHERE m.user_id = $1 AND m.status = 'ACTIVE' AND m.is_primary AND h.status = 'ACTIVE' ORDER BY h.display_name, h.id",
    )
    .bind(user_id)
    .fetch_all(pool)
    .await?)
}

pub async fn account_view(pool: &PgPool, user_id: &str) -> Result<(AccountView, Option<String>)> {
    let row = sqlx::query_as::<_, AccountRow>(
        r#"SELECT u.id, u.first_name, u.last_name, u.email, u.phone,
            (u.email_verified_at IS NOT NULL) AS email_verified,
            (u.phone_verified_at IS NOT NULL) AS phone_verified,
            u.home_city_id AS city, u.preferred_language, u.created_at AS member_since, u.last_login_at,
            (SELECT COUNT(*) FROM owner_followers f WHERE f.user_id = u.id) AS following,
            u.avatar_key
           FROM identity_users u WHERE u.id = $1 AND u.status = 'ACTIVE'"#,
    )
    .bind(user_id)
    .fetch_optional(pool)
    .await?
    .ok_or_else(|| Error::unauthorized(codes::AUTH_REQUIRED))?;
    let primary_owners = primary_owner_names(pool, user_id).await?;
    let avatar_key = row.avatar_key.clone();
    Ok((AccountView {
        id: row.id,
        first_name: row.first_name,
        last_name: row.last_name,
        email: row.email,
        phone: row.phone,
        email_verified: row.email_verified,
        phone_verified: row.phone_verified,
        city: row.city,
        preferred_language: row.preferred_language,
        member_since: row.member_since,
        last_login_at: row.last_login_at,
        following: row.following,
        primary_owners,
        retention_months: RETENTION_MONTHS,
        avatar_url: None,
    }, avatar_key))
}
