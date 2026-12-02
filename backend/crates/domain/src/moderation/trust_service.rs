use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::TRUST_MANAGE;
use serde_json::json;
use sqlx::PgConnection;

use super::messages::{
    TRUST_KIND_INVALID, TRUST_LEVEL_INVALID, TRUST_LIMIT_DAYS_INVALID, TRUST_NOTE_TOO_LONG, TRUST_OWNER_NOT_FOUND,
    TRUST_STRIKE_INVALID, TRUST_STRIKE_NOT_FOUND, TRUST_STRIKE_REVOKED,
};
use super::trust_queries::{self as q, NewEvent};
use super::trust_types::{
    LimitInput, RevokeInput, StrikeInput, TrustEventView, TrustView, VerificationInput, LEVELS, LIMIT_DAYS_MAX, NOTE_MAX,
};

fn note(raw: Option<&str>) -> Result<String> {
    let value = raw.unwrap_or_default().trim().to_string();
    if value.chars().count() > NOTE_MAX {
        return Err(Error::bad_request(TRUST_NOTE_TOO_LONG).with_params(json!({ "max": NOTE_MAX })));
    }
    Ok(value)
}

async fn setting(kernel: &Kernel, key: &str, fallback: i64) -> Result<i64> {
    Ok(super::queries::settings(kernel.db.pool()).await?.get(key).copied().unwrap_or(fallback))
}

async fn current(conn: &mut PgConnection, owner_id: &str) -> Result<TrustView> {
    if !q::owner_exists(conn, owner_id).await? {
        return Err(Error::not_found(TRUST_OWNER_NOT_FOUND));
    }
    q::ensure_row(conn, owner_id).await?;
    q::view(conn, owner_id).await?.ok_or_else(|| Error::not_found(TRUST_OWNER_NOT_FOUND))
}

pub async fn get(kernel: &Kernel, actor: &Actor, owner_id: &str) -> Result<TrustView> {
    actor.require_platform(TRUST_MANAGE)?;
    let mut conn = kernel.db.pool().acquire().await?;
    if !q::owner_exists(&mut conn, owner_id).await? {
        return Err(Error::not_found(TRUST_OWNER_NOT_FOUND));
    }
    Ok(q::view(&mut conn, owner_id).await?.unwrap_or(TrustView {
        owner_id: owner_id.to_string(),
        verification_level: "NONE".to_string(),
        active_strikes: 0,
        limited_until: None,
        response_rate: None,
        response_sample: 0,
        updated_at: chrono::Utc::now(),
    }))
}

pub async fn events(kernel: &Kernel, actor: &Actor, owner_id: &str, kind: Option<&str>, page: PageRequest) -> Result<Page<TrustEventView>> {
    actor.require_platform(TRUST_MANAGE)?;
    if let Some(kind) = kind {
        if !matches!(kind, "STRIKE" | "VERIFICATION" | "LIMIT") {
            return Err(Error::bad_request(TRUST_KIND_INVALID));
        }
    }
    let (rows, total) = q::events(kernel.db.pool(), owner_id, kind, page).await?;
    Ok(Page::new(rows, total, page))
}

pub async fn set_verification(kernel: &Kernel, actor: &Actor, owner_id: &str, input: VerificationInput) -> Result<TrustView> {
    actor.require_platform(TRUST_MANAGE)?;
    actor.ensure_writable()?;
    if !LEVELS.contains(&input.level.as_str()) {
        return Err(Error::bad_request(TRUST_LEVEL_INVALID).with_params(json!({ "allowed": LEVELS })));
    }
    let note = note(input.note.as_deref())?;
    let user = actor.user_id().as_str();
    let mut tx = kernel.db.pool().begin().await?;
    let before = current(&mut tx, owner_id).await?;
    q::set_level(&mut tx, owner_id, &input.level, user).await?;
    let event_id = kernel::ids::new_id("trev");
    q::insert_event(&mut tx, NewEvent {
        id: &event_id, owner_id, kind: "VERIFICATION", reason_code: None, note: &note,
        level: Some(&input.level), listing_id: None, expire_days: None, user_id: user,
    })
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "trust.verification",
        resource_type: "owner",
        resource_id: owner_id,
        reason: None,
        change: json!({ "from": before.verification_level, "to": input.level }),
    })
    .await?;
    let view = q::view(&mut tx, owner_id).await?.ok_or_else(|| Error::not_found(TRUST_OWNER_NOT_FOUND))?;
    tx.commit().await?;
    Ok(view)
}

async fn escalate(kernel: &Kernel, tx: &mut PgConnection, owner_id: &str, user: &str) -> Result<Option<i64>> {
    let strikes = q::active_strikes(tx, owner_id).await?;
    let block_at = setting(kernel, "strike_block_at", 5).await?;
    let limit_at = setting(kernel, "strike_limit_at", 3).await?;
    let days = if strikes >= block_at {
        setting(kernel, "strike_block_days", 30).await?
    } else if strikes >= limit_at {
        setting(kernel, "strike_limit_days", 7).await?
    } else {
        return Ok(None);
    };
    q::set_limit(tx, owner_id, Some(days), user).await?;
    let event_id = kernel::ids::new_id("trev");
    q::insert_event(tx, NewEvent {
        id: &event_id, owner_id, kind: "LIMIT", reason_code: None, note: "",
        level: None, listing_id: None, expire_days: Some(days), user_id: user,
    })
    .await?;
    Ok(Some(days))
}

pub async fn add_strike(kernel: &Kernel, actor: &Actor, owner_id: &str, input: StrikeInput) -> Result<TrustView> {
    actor.require_platform(TRUST_MANAGE)?;
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    super::service::ensure_report_reason_exists(pool, &input.reason_code)
        .await
        .map_err(|_| Error::bad_request(TRUST_STRIKE_INVALID).with_params(json!({ "reasonCode": input.reason_code })))?;
    let note = note(input.note.as_deref())?;
    let expiry = setting(kernel, "strike_expiry_days", 180).await?;
    let user = actor.user_id().as_str();
    let mut tx = pool.begin().await?;
    current(&mut tx, owner_id).await?;
    let event_id = kernel::ids::new_id("trev");
    q::insert_event(&mut tx, NewEvent {
        id: &event_id, owner_id, kind: "STRIKE", reason_code: Some(&input.reason_code), note: &note,
        level: None, listing_id: input.listing_id.as_deref(), expire_days: Some(expiry), user_id: user,
    })
    .await?;
    let limited_days = escalate(kernel, &mut tx, owner_id, user).await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "trust.strike",
        resource_type: "owner",
        resource_id: owner_id,
        reason: Some(&input.reason_code),
        change: json!({ "strikeId": event_id, "limitedDays": limited_days }),
    })
    .await?;
    let view = q::view(&mut tx, owner_id).await?.ok_or_else(|| Error::not_found(TRUST_OWNER_NOT_FOUND))?;
    tx.commit().await?;
    Ok(view)
}

pub async fn revoke_strike(kernel: &Kernel, actor: &Actor, strike_id: &str, input: RevokeInput) -> Result<TrustView> {
    actor.require_platform(TRUST_MANAGE)?;
    actor.ensure_writable()?;
    note(input.note.as_deref())?;
    let user = actor.user_id().as_str();
    let mut tx = kernel.db.pool().begin().await?;
    match q::strike_state(&mut tx, strike_id).await? {
        None => return Err(Error::not_found(TRUST_STRIKE_NOT_FOUND)),
        Some(true) => return Err(Error::conflict(TRUST_STRIKE_REVOKED)),
        Some(false) => {}
    }
    let owner_id = q::revoke_strike(&mut tx, strike_id, user)
        .await?
        .ok_or_else(|| Error::conflict(TRUST_STRIKE_REVOKED))?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "trust.strike_revoked",
        resource_type: "owner",
        resource_id: &owner_id,
        reason: None,
        change: json!({ "strikeId": strike_id }),
    })
    .await?;
    let view = q::view(&mut tx, &owner_id).await?.ok_or_else(|| Error::not_found(TRUST_OWNER_NOT_FOUND))?;
    tx.commit().await?;
    Ok(view)
}

pub async fn set_limit(kernel: &Kernel, actor: &Actor, owner_id: &str, input: LimitInput) -> Result<TrustView> {
    actor.require_platform(TRUST_MANAGE)?;
    actor.ensure_writable()?;
    if input.days.is_some_and(|days| !(1..=LIMIT_DAYS_MAX).contains(&days)) {
        return Err(Error::bad_request(TRUST_LIMIT_DAYS_INVALID).with_params(json!({ "max": LIMIT_DAYS_MAX })));
    }
    let note = note(input.note.as_deref())?;
    let user = actor.user_id().as_str();
    let mut tx = kernel.db.pool().begin().await?;
    current(&mut tx, owner_id).await?;
    q::set_limit(&mut tx, owner_id, input.days, user).await?;
    let event_id = kernel::ids::new_id("trev");
    q::insert_event(&mut tx, NewEvent {
        id: &event_id, owner_id, kind: "LIMIT", reason_code: None, note: &note,
        level: None, listing_id: None, expire_days: input.days, user_id: user,
    })
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "trust.limit",
        resource_type: "owner",
        resource_id: owner_id,
        reason: None,
        change: json!({ "days": input.days }),
    })
    .await?;
    let view = q::view(&mut tx, owner_id).await?.ok_or_else(|| Error::not_found(TRUST_OWNER_NOT_FOUND))?;
    tx.commit().await?;
    Ok(view)
}
