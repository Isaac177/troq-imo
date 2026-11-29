use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::outbox;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::PROPERTIES_MODERATE;
use serde_json::json;
use sqlx::PgPool;

use super::messages::{
    OFFER_KIND_CODE_EXHAUSTED, OFFER_KIND_IN_USE, OFFER_KIND_INACTIVE, OFFER_KIND_NOT_FOUND,
    OFFER_KIND_UNKNOWN,
};
use super::queries;
use super::types::{OfferKindInput, OfferKindListQuery, OfferKindView};
use super::validation::{code_from_name, existing_code, status_filter, validate};

const MAX_CODE_ATTEMPTS: u32 = 99;

pub async fn catalog(
    pool: &PgPool,
    city: City,
    codes: &[String],
    page: PageRequest,
) -> Result<Page<OfferKindView>> {
    queries::catalog(pool, city, codes, page).await
}

pub async fn list(
    pool: &PgPool,
    actor: &Actor,
    query: &OfferKindListQuery,
    page: PageRequest,
) -> Result<Page<OfferKindView>> {
    actor.require_platform(PROPERTIES_MODERATE)?;
    let active = status_filter(query.status.as_deref())?;
    queries::list(pool, query, active, page).await
}

pub async fn enabled_for_city(
    pool: &PgPool,
    city: City,
    codes: &[String],
) -> Result<Vec<OfferKindView>> {
    queries::enabled_for_city(pool, city, codes).await
}

pub async fn ensure_active(pool: &PgPool, codes: &[String]) -> Result<()> {
    for code in codes {
        match queries::find(pool, code).await? {
            None => {
                return Err(Error::bad_request(OFFER_KIND_UNKNOWN).with_params(json!({ "code": code })))
            }
            Some(view) if !view.active => {
                return Err(Error::bad_request(OFFER_KIND_INACTIVE).with_params(json!({ "code": code })))
            }
            Some(_) => {}
        }
    }
    Ok(())
}

pub async fn create(pool: &PgPool, actor: &Actor, input: OfferKindInput) -> Result<OfferKindView> {
    actor.ensure_writable()?;
    actor.require_platform(PROPERTIES_MODERATE)?;
    let valid = validate(&input)?;
    let base = code_from_name(&valid.name_en)?;
    let mut tx = pool.begin().await?;
    let sort_order = match input.sort_order {
        Some(value) => value,
        None => sqlx::query_scalar::<_, i32>("SELECT COALESCE(MAX(sort_order), 0) + 10 FROM offer_kinds")
            .fetch_one(&mut *tx)
            .await?,
    };
    let mut chosen = None;
    for number in 1..=MAX_CODE_ATTEMPTS {
        let candidate = if number == 1 { base.clone() } else { format!("{base}_{number}") };
        chosen = sqlx::query_scalar::<_, String>(
            r#"INSERT INTO offer_kinds (code, name_en, name_fr, icon, sort_order, active)
               VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (code) DO NOTHING RETURNING code"#,
        )
        .bind(&candidate)
        .bind(&valid.name_en)
        .bind(&valid.name_fr)
        .bind(&valid.icon)
        .bind(sort_order)
        .bind(input.active.unwrap_or(true))
        .fetch_optional(&mut *tx)
        .await?;
        if chosen.is_some() {
            break;
        }
    }
    let code = chosen.ok_or_else(|| Error::conflict(OFFER_KIND_CODE_EXHAUSTED))?;
    record(&mut tx, actor, "offer_kind.created", &code).await?;
    tx.commit().await?;
    queries::find(pool, &code)
        .await?
        .ok_or_else(|| Error::internal("created offer kind missing"))
}

pub async fn update(
    pool: &PgPool,
    actor: &Actor,
    code: &str,
    input: OfferKindInput,
) -> Result<OfferKindView> {
    actor.ensure_writable()?;
    actor.require_platform(PROPERTIES_MODERATE)?;
    let code = existing_code(code)?;
    let valid = validate(&input)?;
    let mut tx = pool.begin().await?;
    let locked: Option<String> =
        sqlx::query_scalar("SELECT code FROM offer_kinds WHERE code = $1 FOR UPDATE")
            .bind(&code)
            .fetch_optional(&mut *tx)
            .await?;
    if locked.is_none() {
        return Err(Error::not_found(OFFER_KIND_NOT_FOUND));
    }
    if input.active == Some(false) {
        let links: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM property_type_offer_kinds WHERE offer_kind = $1",
        )
        .bind(&code)
        .fetch_one(&mut *tx)
        .await?;
        let cities: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM city_offer_kinds WHERE offer_kind = $1")
                .bind(&code)
                .fetch_one(&mut *tx)
                .await?;
        if links + cities > 0 {
            return Err(Error::conflict(OFFER_KIND_IN_USE)
                .with_params(json!({ "code": code, "links": links, "cities": cities })));
        }
    }
    let updated = sqlx::query(
        r#"UPDATE offer_kinds SET name_en = $2, name_fr = $3, icon = $4,
           sort_order = COALESCE($5, sort_order), active = COALESCE($6, active), updated_at = now()
           WHERE code = $1"#,
    )
    .bind(&code)
    .bind(&valid.name_en)
    .bind(&valid.name_fr)
    .bind(&valid.icon)
    .bind(input.sort_order)
    .bind(input.active)
    .execute(&mut *tx)
    .await?;
    if updated.rows_affected() != 1 {
        return Err(Error::not_found(OFFER_KIND_NOT_FOUND));
    }
    record(&mut tx, actor, "offer_kind.updated", &code).await?;
    tx.commit().await?;
    queries::find(pool, &code)
        .await?
        .ok_or_else(|| Error::internal("updated offer kind missing"))
}

async fn record(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    actor: &Actor,
    action: &str,
    code: &str,
) -> Result<()> {
    audit::record(tx, &actor.audit(), AuditEntry {
        action,
        resource_type: "offer_kind",
        resource_id: code,
        reason: None,
        change: json!({ "code": code }),
    })
    .await?;
    outbox::enqueue(tx, actor.city, "offer_kind", code, action, json!({ "code": code })).await?;
    Ok(())
}
