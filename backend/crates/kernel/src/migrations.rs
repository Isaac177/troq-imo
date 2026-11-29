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
    migrator.run(pool).await.map_err(|error| anyhow!("migration failed: {error}"))?;
    tracing::info!(directory = %directory, "migrations are up to date");
    Ok(())
}

async fn baseline(pool: &PgPool, migrator: &Migrator, upto: i64) -> Result<()> {
    let tracked: bool = sqlx::query_scalar("SELECT to_regclass('_sqlx_migrations') IS NOT NULL")
        .fetch_one(pool)
        .await?;
    if tracked {
        return Ok(());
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
