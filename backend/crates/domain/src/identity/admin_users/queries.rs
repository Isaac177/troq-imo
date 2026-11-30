use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::PgPool;

use super::types::{AdminUserCounts, AdminUserOverride, AdminUserOwner, AdminUserSummary, ROLE_HOSTS, ROLE_USERS};

const SUMMARY: &str = "SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.status, u.home_city_id AS home_city, u.created_at, u.last_login_at,
    (SELECT COUNT(*) FROM owner_members m JOIN owners o ON o.id = m.owner_id WHERE m.user_id = u.id AND m.status = 'ACTIVE') AS owner_count,
    (SELECT COUNT(*) FROM identity_grants g WHERE g.user_id = u.id AND g.scope_type = 'PLATFORM' AND (g.expires_at IS NULL OR g.expires_at > now())) AS platform_permission_count
    FROM identity_users u";

const SEARCH: &str = "($2::text IS NULL OR u.id ILIKE $2 ESCAPE '\\' OR u.first_name ILIKE $2 ESCAPE '\\' OR u.last_name ILIKE $2 ESCAPE '\\' OR u.email ILIKE $2 ESCAPE '\\' OR u.phone ILIKE $2 ESCAPE '\\' OR concat_ws(' ', u.first_name, u.last_name) ILIKE $2 ESCAPE '\\')";

fn role_clause(role: &str) -> &'static str {
    match role {
        ROLE_HOSTS => " AND EXISTS (SELECT 1 FROM owner_members m JOIN owners o ON o.id = m.owner_id WHERE m.user_id = u.id AND m.status = 'ACTIVE')",
        ROLE_USERS => " AND NOT EXISTS (SELECT 1 FROM owner_members m JOIN owners o ON o.id = m.owner_id WHERE m.user_id = u.id AND m.status = 'ACTIVE')",
        _ => "",
    }
}

pub async fn list(pool: &PgPool, city: &str, search: Option<&str>, role: &str, page: PageRequest) -> Result<(Vec<AdminUserSummary>, i64)> {
    let filter = format!("WHERE u.home_city_id = $1 AND {SEARCH}{}", role_clause(role));
    let total: i64 = sqlx::query_scalar(&format!("SELECT COUNT(*) FROM identity_users u {filter}")).bind(city).bind(search).fetch_one(pool).await?;
    let rows = sqlx::query_as::<_, AdminUserSummary>(&format!("{SUMMARY} {filter} ORDER BY u.created_at DESC, u.id LIMIT $3 OFFSET $4"))
        .bind(city)
        .bind(search)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

pub async fn counts(pool: &PgPool, city: &str, search: Option<&str>) -> Result<AdminUserCounts> {
    let sql = format!(
        "SELECT COUNT(*), COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM owner_members m JOIN owners o ON o.id = m.owner_id WHERE m.user_id = u.id AND m.status = 'ACTIVE'))
         FROM identity_users u WHERE u.home_city_id = $1 AND {SEARCH}"
    );
    let (all, hosts): (i64, i64) = sqlx::query_as(&sql).bind(city).bind(search).fetch_one(pool).await?;
    Ok(AdminUserCounts { all, hosts, users: all - hosts })
}

pub async fn find(pool: &PgPool, city: &str, user_id: &str) -> Result<Option<AdminUserSummary>> {
    Ok(sqlx::query_as::<_, AdminUserSummary>(&format!("{SUMMARY} WHERE u.id = $1 AND u.home_city_id = $2")).bind(user_id).bind(city).fetch_optional(pool).await?)
}

pub async fn owners(pool: &PgPool, user_id: &str) -> Result<Vec<AdminUserOwner>> {
    Ok(sqlx::query_as::<_, AdminUserOwner>(
        "SELECT o.id AS owner_id, o.display_name, o.status, m.is_primary FROM owner_members m JOIN owners o ON o.id = m.owner_id
         WHERE m.user_id = $1 AND m.status = 'ACTIVE' ORDER BY o.display_name, o.id",
    )
    .bind(user_id)
    .fetch_all(pool)
    .await?)
}

pub async fn platform_permissions(pool: &PgPool, user_id: &str) -> Result<Vec<String>> {
    Ok(sqlx::query_scalar("SELECT permission FROM identity_grants WHERE user_id = $1 AND scope_type = 'PLATFORM' AND (expires_at IS NULL OR expires_at > now()) ORDER BY permission")
        .bind(user_id)
        .fetch_all(pool)
        .await?)
}

pub async fn overrides(pool: &PgPool, user_id: &str) -> Result<Vec<AdminUserOverride>> {
    Ok(sqlx::query_as::<_, AdminUserOverride>("SELECT permission, scope_type, scope_id, effect FROM identity_member_overrides WHERE user_id = $1 ORDER BY permission, scope_type")
        .bind(user_id)
        .fetch_all(pool)
        .await?)
}
