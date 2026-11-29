use chrono::{DateTime, Utc};
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{codes, Error, Result};
use kernel::ids::new_id;
use kernel::outbox;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{OWNERS_REVIEW_APPLICATIONS, OWNERS_TEAM};
use serde::{Deserialize, Serialize};
use serde_json::json;
use sqlx::PgPool;
use utoipa::ToSchema;

use super::messages::{AGREEMENT_REQUIRED, AGREEMENT_STATE_INVALID};

pub const AGREEMENT_CODE: &str = "OWNER_AGREEMENT";

#[derive(Debug, Clone, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgreementView {
    pub id: String,
    pub agreement_code: String,
    pub version: i32,
    pub status: String,
    pub title_en: String,
    pub title_fr: String,
    pub body_en: String,
    pub body_fr: String,
    pub published_at: Option<DateTime<Utc>>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OwnerAgreementView {
    pub current: Option<AgreementView>,
    pub accepted: bool,
    pub accepted_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgreementInput {
    pub title_en: String,
    pub title_fr: String,
    pub body_en: String,
    pub body_fr: String,
}

const COLUMNS: &str = "id, agreement_code, version, status, title_en, title_fr, body_en, body_fr, published_at, updated_at";

fn clean(value: &str) -> Result<String> {
    let value = value.trim();
    if value.is_empty() || value.chars().count() > 20_000 {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    Ok(value.to_string())
}

fn validate(input: AgreementInput) -> Result<(String, String, String, String)> {
    Ok((clean(&input.title_en)?, clean(&input.title_fr)?, clean(&input.body_en)?, clean(&input.body_fr)?))
}

async fn owner_in_city(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM owners WHERE id = $1 AND city_id = $2 AND status = 'ACTIVE')")
        .bind(owner_id)
        .bind(actor.city.code())
        .fetch_one(pool)
        .await?)
}

pub async fn current_for_owner(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<OwnerAgreementView> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    actor.require_scoped(OWNERS_TEAM, Some(owner_id), None)?;
    if !owner_in_city(pool, actor, owner_id).await? {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    let sql = format!("SELECT {COLUMNS} FROM identity_agreement_versions WHERE agreement_code = $1 AND status = 'PUBLISHED'");
    let current = sqlx::query_as::<_, AgreementView>(&sql)
        .bind(AGREEMENT_CODE)
        .fetch_optional(pool)
        .await?;
    let accepted_at = match &current {
        Some(version) => sqlx::query_scalar::<_, DateTime<Utc>>(
            "SELECT accepted_at FROM identity_agreement_acceptances WHERE owner_id = $1 AND version_id = $2",
        )
        .bind(owner_id)
        .bind(&version.id)
        .fetch_optional(pool)
        .await?,
        None => None,
    };
    Ok(OwnerAgreementView { accepted: accepted_at.is_some(), accepted_at, current })
}

pub async fn accept(pool: &PgPool, actor: &Actor, owner_id: &str, version_id: &str) -> Result<OwnerAgreementView> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    actor.require_scoped(OWNERS_TEAM, Some(owner_id), None)?;
    if !owner_in_city(pool, actor, owner_id).await? {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    let published: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM identity_agreement_versions WHERE id = $1 AND agreement_code = $2 AND status = 'PUBLISHED')",
    )
    .bind(version_id)
    .bind(AGREEMENT_CODE)
    .fetch_one(pool)
    .await?;
    if !published {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    let mut tx = pool.begin().await?;
    sqlx::query(
        "INSERT INTO identity_agreement_acceptances (id, owner_id, version_id, accepted_by_user_id) VALUES ($1, $2, $3, $4) ON CONFLICT (owner_id, version_id) DO NOTHING",
    )
    .bind(new_id("agreement"))
    .bind(owner_id)
    .bind(version_id)
    .bind(actor.user_id().as_str())
    .execute(&mut *tx)
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agreement.accepted",
        resource_type: "owner",
        resource_id: owner_id,
        reason: None,
        change: json!({ "versionId": version_id }),
    })
    .await?;
    outbox::enqueue(&mut tx, actor.city, "owner", owner_id, "agreement.accepted", json!({ "ownerId": owner_id, "versionId": version_id })).await?;
    tx.commit().await?;
    current_for_owner(pool, actor, owner_id).await
}

pub async fn admin_list(pool: &PgPool, actor: &Actor, status: Option<&str>, page: PageRequest) -> Result<Page<AgreementView>> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let page = page.validated()?;
    let status = status.map(str::trim).filter(|value| !value.is_empty());
    let total = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM identity_agreement_versions WHERE ($1::text IS NULL OR status = $1)")
        .bind(status)
        .fetch_one(pool)
        .await?;
    let sql = format!("SELECT {COLUMNS} FROM identity_agreement_versions WHERE ($1::text IS NULL OR status = $1) ORDER BY agreement_code, version DESC LIMIT $2 OFFSET $3");
    let items = sqlx::query_as::<_, AgreementView>(&sql)
        .bind(status)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok(Page::new(items, total, page))
}

pub async fn create(pool: &PgPool, actor: &Actor, input: AgreementInput) -> Result<AgreementView> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let (title_en, title_fr, body_en, body_fr) = validate(input)?;
    let next: i32 = sqlx::query_scalar("SELECT COALESCE(MAX(version), 0) + 1 FROM identity_agreement_versions WHERE agreement_code = $1")
        .bind(AGREEMENT_CODE)
        .fetch_one(pool)
        .await?;
    let id = new_id("agreement");
    sqlx::query(
        "INSERT INTO identity_agreement_versions (id, agreement_code, version, status, title_en, title_fr, body_en, body_fr) VALUES ($1, $2, $3, 'DRAFT', $4, $5, $6, $7)",
    )
    .bind(&id)
    .bind(AGREEMENT_CODE)
    .bind(next)
    .bind(title_en)
    .bind(title_fr)
    .bind(body_en)
    .bind(body_fr)
    .execute(pool)
    .await?;
    find(pool, &id).await
}

pub async fn publish(pool: &PgPool, actor: &Actor, id: &str) -> Result<AgreementView> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let mut tx = pool.begin().await?;
    let status: Option<String> = sqlx::query_scalar("SELECT status FROM identity_agreement_versions WHERE id = $1 FOR UPDATE")
        .bind(id)
        .fetch_optional(&mut *tx)
        .await?;
    match status.as_deref() {
        Some("DRAFT") => {}
        Some(_) => return Err(Error::conflict(AGREEMENT_STATE_INVALID)),
        None => return Err(Error::not_found(codes::NOT_FOUND)),
    }
    sqlx::query("UPDATE identity_agreement_versions SET status = 'RETIRED', updated_at = now() WHERE agreement_code = $1 AND status = 'PUBLISHED'")
        .bind(AGREEMENT_CODE)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE identity_agreement_versions SET status = 'PUBLISHED', published_at = now(), updated_at = now() WHERE id = $1")
        .bind(id)
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agreement.published",
        resource_type: "agreement_version",
        resource_id: id,
        reason: None,
        change: json!({ "agreementCode": AGREEMENT_CODE }),
    })
    .await?;
    tx.commit().await?;
    find(pool, id).await
}

pub async fn retire(pool: &PgPool, actor: &Actor, id: &str) -> Result<AgreementView> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let updated = sqlx::query("UPDATE identity_agreement_versions SET status = 'RETIRED', updated_at = now() WHERE id = $1 AND status = 'PUBLISHED'")
        .bind(id)
        .execute(pool)
        .await?;
    if updated.rows_affected() == 0 {
        return Err(Error::conflict(AGREEMENT_STATE_INVALID));
    }
    find(pool, id).await
}

pub async fn ensure_accepted(conn: &mut sqlx::PgConnection, owner_id: &str) -> Result<()> {
    let current: Option<String> = sqlx::query_scalar(
        "SELECT id FROM identity_agreement_versions WHERE agreement_code = $1 AND status = 'PUBLISHED'",
    )
    .bind(AGREEMENT_CODE)
    .fetch_optional(&mut *conn)
    .await?;
    let Some(version_id) = current else {
        return Ok(());
    };
    let accepted: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM identity_agreement_acceptances WHERE owner_id = $1 AND version_id = $2)",
    )
    .bind(owner_id)
    .bind(&version_id)
    .fetch_one(&mut *conn)
    .await?;
    if accepted {
        Ok(())
    } else {
        Err(Error::conflict(AGREEMENT_REQUIRED).with_params(json!({ "ownerId": owner_id, "versionId": version_id })))
    }
}

async fn find(pool: &PgPool, id: &str) -> Result<AgreementView> {
    let sql = format!("SELECT {COLUMNS} FROM identity_agreement_versions WHERE id = $1");
    sqlx::query_as::<_, AgreementView>(&sql)
        .bind(id)
        .fetch_optional(pool)
        .await?
        .ok_or_else(|| Error::not_found(codes::NOT_FOUND))
}
