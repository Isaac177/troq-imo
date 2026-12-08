use std::path::Path;

use anyhow::{anyhow, Result};
use sqlx::migrate::Migrator;
use sqlx::PgPool;

use crate::config::{optional, parsed_or};

pub async fn apply_on_start(pool: &PgPool) -> Result<()> {
    if !parsed_or("AUTO_MIGRATE", false)? {
        return Ok(());
    }
    let directory = optional("MIGRATIONS_DIR").unwrap_or_else(|| "migrations".to_string());
    let migrator = Migrator::new(Path::new(&directory))
        .await
        .map_err(|error| anyhow!("cannot read migrations from {directory}: {error}"))?;
    if let Some(upto) = optional("MIGRATIONS_BASELINE") {
        let upto: i64 = upto.parse().map_err(|error| anyhow!("invalid MIGRATIONS_BASELINE: {error}"))?;
        baseline(pool, &migrator, upto).await?;
    }
    refuse_destructive(pool, &migrator).await?;
    migrator.run(pool).await.map_err(|error| anyhow!("migration failed: {error}"))?;
    tracing::info!(directory = %directory, "migrations are up to date");
    Ok(())
}

const DESTRUCTIVE: [&str; 4] = ["drop schema", "drop database", "truncate", "drop table"];

fn destructive_statement(sql: &str) -> Option<&'static str> {
    let normalized = sql.to_ascii_lowercase().split_whitespace().collect::<Vec<_>>().join(" ");
    DESTRUCTIVE.iter().copied().find(|pattern| normalized.contains(pattern))
}

async fn is_tracked(pool: &PgPool) -> Result<bool> {
    Ok(sqlx::query_scalar("SELECT to_regclass('_sqlx_migrations') IS NOT NULL").fetch_one(pool).await?)
}

async fn applied_versions(pool: &PgPool) -> Result<Vec<i64>> {
    if !is_tracked(pool).await? {
        return Ok(Vec::new());
    }
    Ok(sqlx::query_scalar("SELECT version FROM _sqlx_migrations WHERE success").fetch_all(pool).await?)
}

async fn refuse_destructive(pool: &PgPool, migrator: &Migrator) -> Result<()> {
    if optional("APP_ENV").as_deref() != Some("production") || parsed_or("ALLOW_DESTRUCTIVE_MIGRATIONS", false)? {
        return Ok(());
    }
    let applied = applied_versions(pool).await?;
    let pending = migrator
        .iter()
        .filter(|migration| !migration.migration_type.is_down_migration() && !applied.contains(&migration.version));
    for migration in pending {
        if let Some(pattern) = destructive_statement(&migration.sql) {
            return Err(anyhow!(
                "migration {} contains `{pattern}`; nothing was applied. Review it, then set ALLOW_DESTRUCTIVE_MIGRATIONS=true for one start",
                migration.version
            ));
        }
    }
    Ok(())
}

async fn baseline(pool: &PgPool, migrator: &Migrator, upto: i64) -> Result<()> {
    if is_tracked(pool).await? {
        return Ok(());
    }
    let tables: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' AND table_name <> 'spatial_ref_sys'",
    )
    .fetch_one(pool)
    .await?;
    if tables == 0 {
        return Err(anyhow!("MIGRATIONS_BASELINE is set but the database has no tables; refusing to record migrations that were never applied"));
    }
    sqlx::query(
        "CREATE TABLE _sqlx_migrations (
            version BIGINT PRIMARY KEY,
            description TEXT NOT NULL,
            installed_on TIMESTAMPTZ NOT NULL DEFAULT now(),
            success BOOLEAN NOT NULL,
            checksum BYTEA NOT NULL,
            execution_time BIGINT NOT NULL
        )",
    )
    .execute(pool)
    .await?;
    for migration in migrator.iter().filter(|migration| migration.version <= upto && !migration.migration_type.is_down_migration()) {
        sqlx::query("INSERT INTO _sqlx_migrations (version, description, success, checksum, execution_time) VALUES ($1, $2, TRUE, $3, 0)")
            .bind(migration.version)
            .bind(&*migration.description)
            .bind(&*migration.checksum)
            .execute(pool)
            .await?;
    }
    tracing::info!(upto, "recorded existing migrations as applied");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn data_loss_statements_are_detected_across_whitespace_and_case() {
        assert_eq!(destructive_statement("DROP   SCHEMA public CASCADE;"), Some("drop schema"));
        assert_eq!(destructive_statement("truncate table owners;"), Some("truncate"));
        assert_eq!(destructive_statement("DROP\nTABLE old_things;"), Some("drop table"));
        assert_eq!(destructive_statement("DROP DATABASE mungini;"), Some("drop database"));
    }

    #[test]
    fn routine_migrations_pass() {
        assert_eq!(destructive_statement("ALTER TABLE identity_users ADD COLUMN whatsapp_notifications boolean NOT NULL DEFAULT true;"), None);
        assert_eq!(destructive_statement("DROP VIEW IF EXISTS v_owner; CREATE VIEW v_owner AS SELECT 1;"), None);
        assert_eq!(destructive_statement("ALTER TABLE a RENAME TO b;"), None);
    }
}
