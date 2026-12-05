use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::PAGES_WRITE;
use serde_json::json;
use sqlx::PgPool;

use super::messages::{TEXT_PAGE_FIELD_INVALID, TEXT_PAGE_NOT_FOUND};
use super::queries;
use super::types::{TextPageInput, TextPageView};

const MAX_TITLE_LENGTH: usize = 160;
const MAX_BODY_LENGTH: usize = 60_000;

fn field(value: &str, limit: usize) -> Result<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() || trimmed.chars().count() > limit {
        return Err(Error::bad_request(TEXT_PAGE_FIELD_INVALID));
    }
    Ok(trimmed.to_string())
}

fn validated(input: TextPageInput) -> Result<TextPageInput> {
    Ok(TextPageInput {
        title_en: field(&input.title_en, MAX_TITLE_LENGTH)?,
        title_fr: field(&input.title_fr, MAX_TITLE_LENGTH)?,
        body_en: field(&input.body_en, MAX_BODY_LENGTH)?,
        body_fr: field(&input.body_fr, MAX_BODY_LENGTH)?,
    })
}

pub async fn public(pool: &PgPool, slug: &str) -> Result<TextPageView> {
    queries::find(pool, slug).await?.ok_or_else(|| Error::not_found(TEXT_PAGE_NOT_FOUND))
}

pub async fn list(pool: &PgPool, actor: &Actor, page: PageRequest) -> Result<Page<TextPageView>> {
    actor.require_platform(PAGES_WRITE)?;
    queries::list(pool, page).await
}

pub async fn get(pool: &PgPool, actor: &Actor, slug: &str) -> Result<TextPageView> {
    actor.require_platform(PAGES_WRITE)?;
    public(pool, slug).await
}

pub async fn update(pool: &PgPool, actor: &Actor, slug: &str, input: TextPageInput) -> Result<TextPageView> {
    actor.require_platform(PAGES_WRITE)?;
    actor.ensure_writable()?;
    let input = validated(input)?;
    let updated = queries::update(pool, slug, &input, actor.user_id().as_str())
        .await?
        .ok_or_else(|| Error::not_found(TEXT_PAGE_NOT_FOUND))?;
    let mut tx = pool.begin().await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "text_page.updated",
        resource_type: "text_page",
        resource_id: slug,
        reason: None,
        change: json!({ "slug": slug }),
    })
    .await?;
    tx.commit().await?;
    Ok(updated)
}
