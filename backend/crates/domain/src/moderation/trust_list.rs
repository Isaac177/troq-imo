use axum::extract::rejection::QueryRejection;
use axum::extract::{Json, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{Error, ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::TRUST_MANAGE;
use sqlx::PgPool;

use super::extract;
use super::messages::{TRUST_FLAG_INVALID, TRUST_LEVEL_INVALID};
use super::trust_list_types::{TrustListQuery, TrustOwnerView};
use super::trust_types::LEVELS;

const FILTER: &str = r#"
    FROM owners o
    LEFT JOIN seller_trust t ON t.owner_id = o.id
    LEFT JOIN LATERAL (
        SELECT count(*) AS n FROM seller_trust_events e
        WHERE e.owner_id = o.id AND e.kind = 'STRIKE' AND e.revoked_at IS NULL AND e.expires_at > now()
    ) s ON true
    WHERE o.status = 'ACTIVE'
      AND ($1::text IS NULL OR o.display_name ILIKE $1 ESCAPE '\')
      AND ($2::text IS NULL OR COALESCE(t.verification_level, 'NONE') = $2)
      AND ($3::text IS NULL
           OR ($3 = 'LIMITED' AND t.limited_until > now())
           OR ($3 = 'STRIKES' AND s.n > 0))
"#;

const COLUMNS: &str = r#"o.id AS owner_id, o.display_name, o.kind,
    COALESCE(t.verification_level, 'NONE') AS verification_level,
    s.n AS active_strikes,
    CASE WHEN t.limited_until > now() THEN t.limited_until END AS limited_until,
    t.response_rate::float8 AS response_rate,
    COALESCE(t.response_sample, 0) AS response_sample,
    t.updated_at"#;

async fn query(pool: &PgPool, pattern: Option<&str>, level: Option<&str>, flag: Option<&str>, page: PageRequest) -> Result<Page<TrustOwnerView>> {
    let total: i64 = sqlx::query_scalar(&format!("SELECT count(*) {FILTER}"))
        .bind(pattern)
        .bind(level)
        .bind(flag)
        .fetch_one(pool)
        .await?;
    let sql = format!("SELECT {COLUMNS} {FILTER} ORDER BY s.n DESC, o.display_name, o.id LIMIT $4 OFFSET $5");
    let items = sqlx::query_as::<_, TrustOwnerView>(&sql)
        .bind(pattern)
        .bind(level)
        .bind(flag)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok(Page::new(items, total, page))
}

pub async fn list_service(pool: &PgPool, actor: &Actor, input: TrustListQuery, page: PageRequest) -> Result<Page<TrustOwnerView>> {
    actor.require_platform(TRUST_MANAGE)?;
    let level = input.level.as_deref().map(str::trim).filter(|value| !value.is_empty());
    if let Some(level) = level {
        if !LEVELS.contains(&level) {
            return Err(Error::bad_request(TRUST_LEVEL_INVALID));
        }
    }
    let flag = input.flag.as_deref().map(str::trim).filter(|value| !value.is_empty());
    if let Some(flag) = flag {
        if !matches!(flag, "LIMITED" | "STRIKES") {
            return Err(Error::bad_request(TRUST_FLAG_INVALID));
        }
    }
    let pattern = input.search.as_deref().map(str::trim).filter(|value| !value.is_empty()).map(|value| {
        format!("%{}%", value.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_"))
    });
    query(pool, pattern.as_deref(), level, flag, page).await
}

#[utoipa::path(
    get, path = "/api/admin/trust/owners", operation_id = "admin_trust_owners_list", tag = "moderation",
    params(TrustListQuery),
    responses((status = 200, body = Envelope<Page<TrustOwnerView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, input: std::result::Result<Query<TrustListQuery>, QueryRejection>) -> Result<Json<Envelope<Page<TrustOwnerView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let input = extract::query(input)?;
    let page = extract::paging(input.page, input.page_size)?;
    Ok(Json(Envelope::ok(list_service(state.kernel().db.pool(), &actor, input, page).await?, request_id)))
}
