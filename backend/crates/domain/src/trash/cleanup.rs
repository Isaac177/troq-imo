use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::permissions::names::DATA_PURGE;
use kernel::storage::Storage;
use serde_json::json;
use sqlx::{PgPool, Postgres, Transaction};

use super::messages::{CLEANUP_PREFIX_INVALID, CLEANUP_SELECTION_EMPTY, PURGE_BLOCKED};
use super::purger::Purger;
use super::service::{delete_files, report};
use super::types::{CleanupInput, CleanupScanView, CleanupTargetView, PurgeReport};

const DEFAULT_PREFIX: &str = "seed-";
const MIN_PREFIX: usize = 3;
const MAX_PREFIX: usize = 40;

const TARGETS: [(&str, &str); 6] = [
    ("reservation", "stay_reservations"),
    ("application", "owner_applications"),
    ("post", "listings"),
    ("property", "assets"),
    ("owner", "owners"),
    ("user", "identity_users"),
];

fn prefix(value: Option<&str>) -> Result<String> {
    let value = value.map(str::trim).filter(|text| !text.is_empty()).unwrap_or(DEFAULT_PREFIX);
    let valid = (MIN_PREFIX..=MAX_PREFIX).contains(&value.chars().count())
        && value.chars().all(|character| character.is_ascii_lowercase() || character.is_ascii_digit() || character == '-' || character == '_');
    if !valid {
        return Err(Error::bad_request(CLEANUP_PREFIX_INVALID));
    }
    Ok(value.to_owned())
}

fn pattern(prefix: &str) -> String {
    format!("{}%", prefix.replace('_', "\\_"))
}

async fn exists(tx: &mut Transaction<'_, Postgres>, table: &str) -> Result<bool> {
    let found: Option<String> = sqlx::query_scalar("SELECT to_regclass($1)::text").bind(table).fetch_one(&mut **tx).await?;
    Ok(found.is_some())
}

async fn matching(tx: &mut Transaction<'_, Postgres>, table: &str, pattern: &str, actor_id: &str) -> Result<Vec<String>> {
    let sql = format!("SELECT id::text FROM {table} WHERE id::text LIKE $1 AND id::text <> $2 ORDER BY id");
    Ok(sqlx::query_scalar(&sql).bind(pattern).bind(actor_id).fetch_all(&mut **tx).await?)
}

pub async fn scan(pool: &PgPool, actor: &Actor, requested: Option<&str>) -> Result<CleanupScanView> {
    actor.require_platform(DATA_PURGE)?;
    let prefix = prefix(requested)?;
    let pattern = pattern(&prefix);
    let mut tx = pool.begin().await?;
    let mut targets = Vec::new();
    for (code, table) in TARGETS {
        if !exists(&mut tx, table).await? {
            continue;
        }
        let rows = matching(&mut tx, table, &pattern, actor.user_id().as_str()).await?;
        targets.push(CleanupTargetView { code: code.to_owned(), matching: rows.len() as i64 });
    }
    tx.rollback().await?;
    Ok(CleanupScanView { prefix, targets })
}

pub async fn run(pool: &PgPool, storage: &Storage, actor: &Actor, input: CleanupInput, dry_run: bool) -> Result<PurgeReport> {
    actor.require_platform(DATA_PURGE)?;
    actor.ensure_writable()?;
    let prefix = prefix(Some(&input.prefix))?;
    let pattern = pattern(&prefix);
    let chosen: Vec<(&str, &str)> = TARGETS.iter().copied().filter(|(code, _)| input.targets.iter().any(|target| target == code)).collect();
    if chosen.is_empty() {
        return Err(Error::bad_request(CLEANUP_SELECTION_EMPTY));
    }
    let mut tx = pool.begin().await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "cleanup.run",
        resource_type: "data_cleanup",
        resource_id: &prefix,
        reason: None,
        change: json!({ "targets": input.targets, "dryRun": dry_run }),
    })
    .await?;
    let mut purger = Purger::load(&mut tx).await?;
    for (_, table) in chosen {
        if !exists(&mut tx, table).await? {
            continue;
        }
        let ids = matching(&mut tx, table, &pattern, actor.user_id().as_str()).await?;
        if ids.is_empty() {
            continue;
        }
        purger.purge(&mut tx, table, "id", ids).await.map_err(|error| {
            tracing::warn!(%error, %table, "cleanup blocked");
            Error::conflict(PURGE_BLOCKED)
        })?;
    }
    let result = report(&purger, !dry_run);
    if dry_run {
        tx.rollback().await?;
        return Ok(result);
    }
    tx.commit().await?;
    delete_files(storage, &purger.files).await;
    Ok(result)
}
