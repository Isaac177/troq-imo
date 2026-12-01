use kernel::error::{Error, Result};
use sqlx::PgPool;

use super::messages::RATE_LIMITED;

pub struct Limit {
    pub scope: &'static str,
    pub max: i64,
    pub window_secs: i64,
}

const MAX_SUBJECT_CHARS: usize = 128;

fn subject(value: &str) -> String {
    value.trim().to_lowercase().chars().take(MAX_SUBJECT_CHARS).collect()
}

pub async fn hit(pool: &PgPool, limit: &Limit, value: &str) -> Result<()> {
    let subject = subject(value);
    let recent: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM identity_auth_events WHERE scope = $1 AND subject = $2 AND created_at > now() - make_interval(secs => $3)",
    )
    .bind(limit.scope)
    .bind(&subject)
    .bind(limit.window_secs as f64)
    .fetch_one(pool)
    .await?;
    if recent >= limit.max {
        return Err(Error::too_many_requests(RATE_LIMITED)
            .with_params(serde_json::json!({ "retryAfterSeconds": limit.window_secs })));
    }
    sqlx::query("INSERT INTO identity_auth_events (scope, subject) VALUES ($1, $2)")
        .bind(limit.scope)
        .bind(&subject)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn purge(pool: &PgPool, limit: i64) -> Result<u64> {
    let events = sqlx::query(
        "DELETE FROM identity_auth_events WHERE id IN (SELECT id FROM identity_auth_events WHERE created_at < now() - interval '1 day' ORDER BY created_at LIMIT $1)",
    )
    .bind(limit)
    .execute(pool)
    .await?;
    let challenges = sqlx::query(
        "DELETE FROM identity_used_challenges WHERE token_digest IN (SELECT token_digest FROM identity_used_challenges WHERE used_at < now() - interval '1 hour' ORDER BY used_at LIMIT $1)",
    )
    .bind(limit)
    .execute(pool)
    .await?;
    Ok(events.rows_affected() + challenges.rows_affected())
}

#[cfg(test)]
mod tests {
    use super::*;

    static MIGRATOR: sqlx::migrate::Migrator = sqlx::migrate!("../../migrations");
    const TEST_LIMIT: Limit = Limit { scope: "test", max: 2, window_secs: 60 };

    #[sqlx::test(migrator = "MIGRATOR")]
    async fn blocks_after_the_limit_and_isolates_subjects(pool: PgPool) {
        assert!(hit(&pool, &TEST_LIMIT, "10.0.0.1").await.is_ok());
        assert!(hit(&pool, &TEST_LIMIT, "10.0.0.1").await.is_ok());
        assert!(hit(&pool, &TEST_LIMIT, "10.0.0.1").await.is_err());
        assert!(hit(&pool, &TEST_LIMIT, "10.0.0.2").await.is_ok());
    }

    #[test]
    fn subjects_are_normalised_and_bounded() {
        assert_eq!(subject(" A@B.com "), "a@b.com");
        assert_eq!(subject(&"x".repeat(500)).len(), MAX_SUBJECT_CHARS);
    }
}
