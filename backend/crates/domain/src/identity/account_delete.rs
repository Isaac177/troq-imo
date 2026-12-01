use chrono::{DateTime, Utc};
use kernel::error::{codes, Error, Result};
use serde::{Deserialize, Serialize};
use serde_json::json;
use sqlx::PgPool;
use utoipa::ToSchema;

use super::account_view::{primary_owner_names, RETENTION_MONTHS};
use super::messages::{ACCOUNT_OWNER_PRIMARY, PASSWORD_INVALID};
use super::password_login;
use super::throttle::{hit, Limit};

const DELETE_ATTEMPTS: Limit = Limit { scope: "account_delete", max: 5, window_secs: 3600 };
const MAX_PASSWORD_BYTES: usize = 1024;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DeleteAccountInput {
    pub password: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DeletionView {
    pub deleted_at: DateTime<Utc>,
    pub purge_after: DateTime<Utc>,
}

pub async fn delete_account(pool: &PgPool, user_id: &str, input: DeleteAccountInput) -> Result<DeletionView> {
    let password = input.password.trim().to_string();
    if password.is_empty() || password.len() > MAX_PASSWORD_BYTES {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    hit(pool, &DELETE_ATTEMPTS, user_id).await?;
    let hash: Option<String> = sqlx::query_scalar("SELECT password_hash FROM identity_users WHERE id = $1 AND status = 'ACTIVE'")
        .bind(user_id)
        .fetch_optional(pool)
        .await?
        .flatten();
    let Some(hash) = hash else {
        return Err(Error::unauthorized(codes::AUTH_REQUIRED));
    };
    let valid = tokio::task::spawn_blocking(move || password_login::verify(&password, &hash))
        .await
        .map_err(|error| Error::internal(error.to_string()))?;
    if !valid {
        return Err(Error::bad_request(PASSWORD_INVALID));
    }
    let owners = primary_owner_names(pool, user_id).await?;
    if !owners.is_empty() {
        return Err(Error::conflict(ACCOUNT_OWNER_PRIMARY).with_params(json!({ "owners": owners })));
    }
    let mut tx = pool.begin().await?;
    let updated: Option<(DateTime<Utc>, DateTime<Utc>)> = sqlx::query_as(
        "UPDATE identity_users SET status = 'DELETED', deleted_at = now(), revoked_before = GREATEST(COALESCE(revoked_before, 0), FLOOR(EXTRACT(EPOCH FROM now()))::bigint + 1)  WHERE id = $1 AND status = 'ACTIVE' RETURNING deleted_at, deleted_at + make_interval(months => $2)",
    )
    .bind(user_id)
    .bind(RETENTION_MONTHS)
    .fetch_optional(&mut *tx)
    .await?;
    let Some((deleted_at, purge_after)) = updated else {
        return Err(Error::unauthorized(codes::AUTH_REQUIRED));
    };
    sqlx::query("UPDATE identity_refresh_sessions SET revoked_at = COALESCE(revoked_at, now()) WHERE user_id = $1")
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE devices SET user_id = NULL, linked_at = NULL, push_token = NULL, push_token_updated_at = NULL WHERE user_id = $1")
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
    sqlx::query("DELETE FROM owner_followers WHERE user_id = $1")
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE owner_members SET status = 'REMOVED', removed_at = now() WHERE user_id = $1 AND status = 'ACTIVE'")
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;
    Ok(DeletionView { deleted_at, purge_after })
}

pub async fn purge_deleted_accounts(pool: &PgPool, limit: i64) -> Result<u64> {
    if !(1..=1000).contains(&limit) {
        return Err(Error::bad_request(codes::PAGE_SIZE_INVALID));
    }
    let mut tx = pool.begin().await?;
    let ids: Vec<String> = sqlx::query_scalar(
        "SELECT id FROM identity_users WHERE status = 'DELETED' AND anonymized_at IS NULL AND deleted_at < now() - make_interval(months => $1) ORDER BY deleted_at LIMIT $2 FOR UPDATE SKIP LOCKED",
    )
    .bind(RETENTION_MONTHS)
    .bind(limit)
    .fetch_all(&mut *tx)
    .await?;
    if ids.is_empty() {
        return Ok(0);
    }
    sqlx::query("UPDATE identity_users SET email = NULL, phone = NULL, first_name = NULL, last_name = NULL, password_hash = NULL, email_verified_at = NULL, phone_verified_at = NULL, anonymized_at = now()  WHERE id = ANY($1)")
        .bind(&ids)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE chat_messages SET body = '-' WHERE sender_user_id = ANY($1)")
        .bind(&ids)
        .execute(&mut *tx)
        .await?;
    sqlx::query("DELETE FROM identity_refresh_sessions WHERE user_id = ANY($1)")
        .bind(&ids)
        .execute(&mut *tx)
        .await?;
    sqlx::query("DELETE FROM identity_login_attempts WHERE user_id = ANY($1)")
        .bind(&ids)
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;
    Ok(ids.len() as u64)
}

#[cfg(test)]
mod tests {
    use super::*;

    static MIGRATOR: sqlx::migrate::Migrator = sqlx::migrate!("../../migrations");

    #[sqlx::test(migrator = "MIGRATOR")]
    async fn deleted_accounts_are_anonymized_only_after_the_retention_period(pool: PgPool) {
        sqlx::query("INSERT INTO identity_users (id, home_city_id, status, role, email, first_name, deleted_at) VALUES ('seed-user-old', 'GOMA', 'DELETED', 'guest', 'old@example.com', 'Old', now() - interval '7 months'), ('seed-user-new', 'GOMA', 'DELETED', 'guest', 'new@example.com', 'New', now() - interval '1 month')")
            .execute(&pool)
            .await
            .unwrap();
        assert_eq!(purge_deleted_accounts(&pool, 100).await.unwrap(), 1);
        let old: Option<String> = sqlx::query_scalar("SELECT email FROM identity_users WHERE id = 'seed-user-old'").fetch_one(&pool).await.unwrap();
        let new: Option<String> = sqlx::query_scalar("SELECT email FROM identity_users WHERE id = 'seed-user-new'").fetch_one(&pool).await.unwrap();
        assert!(old.is_none());
        assert_eq!(new.as_deref(), Some("new@example.com"));
        assert_eq!(purge_deleted_accounts(&pool, 100).await.unwrap(), 0);
    }
}
