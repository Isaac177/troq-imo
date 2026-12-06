use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::numbering::format_for_city_code;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{DATA_PURGE, DATA_TRASH};
use kernel::storage::Storage;
use serde_json::json;
use sqlx::PgPool;

use super::kinds::Kind;
use super::messages::{PURGE_BLOCKED, TRASH_ALREADY_DELETED, TRASH_NOT_DELETED, TRASH_NOT_FOUND, TRASH_REASON_REQUIRED};
use super::purger::Purger;
use super::queries;
use super::types::{PurgeReport, TableCount, TrashActionView, TrashItemView, TrashRow};

const MAX_REASON: usize = 500;

fn view(row: TrashRow) -> TrashItemView {
    let record_number = Kind::parse(&row.kind)
        .ok()
        .and_then(|kind| format_for_city_code(kind.scope(), &row.city_id, row.record_number))
        .unwrap_or_else(|| row.record_number.to_string());
    TrashItemView {
        kind: row.kind,
        id: row.id,
        record_number,
        title: row.title,
        status: row.status,
        deleted_at: row.deleted_at,
        deleted_by: row.deleted_by,
        deleted_by_name: row.deleted_by_name,
        deletion_reason: row.deletion_reason,
    }
}

fn reason(value: &str) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() || trimmed.chars().count() > MAX_REASON {
        return Err(Error::bad_request(TRASH_REASON_REQUIRED));
    }
    Ok(trimmed.to_owned())
}

pub async fn list(pool: &PgPool, actor: &Actor, kind: Option<&str>, search: Option<&str>, page: PageRequest) -> Result<Page<TrashItemView>> {
    actor.require_platform(DATA_TRASH)?;
    let kind = kind.map(str::trim).filter(|value| !value.is_empty()).map(Kind::parse).transpose()?;
    let search = search.map(str::trim).filter(|value| !value.is_empty());
    let page = page.validated()?;
    let (rows, total) = queries::list(pool, actor.city.code(), kind, search, page).await?;
    Ok(Page::new(rows.into_iter().map(view).collect(), total, page))
}

pub async fn soft_delete(pool: &PgPool, actor: &Actor, kind: &str, id: &str, reason_text: &str) -> Result<TrashActionView> {
    actor.require_platform(DATA_TRASH)?;
    actor.ensure_writable()?;
    let kind = Kind::parse(kind)?;
    let reason_text = reason(reason_text)?;
    let mut tx = pool.begin().await?;
    let previous = queries::soft_delete(&mut tx, kind, id, actor.city.code(), actor.user_id().as_str(), &reason_text).await?;
    let Some(previous) = previous else {
        return match queries::is_deleted(&mut tx, kind, id, actor.city.code()).await? {
            Some(true) => Err(Error::conflict(TRASH_ALREADY_DELETED)),
            _ => Err(Error::not_found(TRASH_NOT_FOUND)),
        };
    };
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "trash.deleted",
        resource_type: kind.code(),
        resource_id: id,
        reason: Some(&reason_text),
        change: json!({ "previousStatus": previous }),
    })
    .await?;
    tx.commit().await?;
    Ok(TrashActionView { kind: kind.code().to_owned(), id: id.to_owned(), status: "DELETED".to_owned() })
}

pub async fn restore(pool: &PgPool, actor: &Actor, kind: &str, id: &str) -> Result<TrashActionView> {
    actor.require_platform(DATA_TRASH)?;
    actor.ensure_writable()?;
    let kind = Kind::parse(kind)?;
    let mut tx = pool.begin().await?;
    let Some(status) = queries::restore(&mut tx, kind, id, actor.city.code()).await? else {
        return match queries::is_deleted(&mut tx, kind, id, actor.city.code()).await? {
            Some(false) => Err(Error::conflict(TRASH_NOT_DELETED)),
            _ => Err(Error::not_found(TRASH_NOT_FOUND)),
        };
    };
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "trash.restored",
        resource_type: kind.code(),
        resource_id: id,
        reason: None,
        change: json!({ "status": status }),
    })
    .await?;
    tx.commit().await?;
    Ok(TrashActionView { kind: kind.code().to_owned(), id: id.to_owned(), status })
}

pub fn report(purger: &Purger, applied: bool) -> PurgeReport {
    let counts: Vec<TableCount> = purger.counts.iter().map(|(table, rows)| TableCount { table: table.clone(), rows: *rows }).collect();
    let total = counts.iter().map(|entry| entry.rows).sum();
    PurgeReport { counts, total, files: purger.files.len() as i64, applied }
}

pub async fn delete_files(storage: &Storage, keys: &[String]) {
    for key in keys {
        if let Err(error) = crate::properties::media::delete_image(storage, key).await {
            tracing::warn!(%key, %error, "purged file could not be removed from storage");
        }
    }
}

pub async fn purge(pool: &PgPool, storage: &Storage, actor: &Actor, kind: &str, id: &str, reason_text: Option<&str>, dry_run: bool) -> Result<PurgeReport> {
    actor.require_platform(DATA_PURGE)?;
    actor.ensure_writable()?;
    let kind = Kind::parse(kind)?;
    let reason_text = reason_text.map(str::trim).filter(|value| !value.is_empty()).map(|value| value.chars().take(MAX_REASON).collect::<String>());
    let mut tx = pool.begin().await?;
    if queries::is_deleted(&mut tx, kind, id, actor.city.code()).await?.is_none() {
        return Err(Error::not_found(TRASH_NOT_FOUND));
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "trash.purged",
        resource_type: kind.code(),
        resource_id: id,
        reason: reason_text.as_deref(),
        change: json!({ "dryRun": dry_run }),
    })
    .await?;
    let mut purger = Purger::load(&mut tx).await?;
    purger.purge(&mut tx, kind.table(), "id", vec![id.to_owned()]).await.map_err(|error| {
        tracing::warn!(%error, table = kind.table(), %id, "purge blocked");
        Error::conflict(PURGE_BLOCKED)
    })?;
    let result = report(&purger, !dry_run);
    if dry_run {
        tx.rollback().await?;
        return Ok(result);
    }
    tx.commit().await?;
    delete_files(storage, &purger.files).await;
    Ok(result)
}
