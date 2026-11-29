use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, Path, State};
use chrono::{DateTime, Utc};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{codes, Error, ErrorBody, Result};
use kernel::permissions::names::{BILLING_PAYOUT_DETAILS, BILLING_SETTLEMENTS};
use kernel::{Kernel, KernelState};
use serde::{Deserialize, Serialize};
use sqlx::PgPool;
use utoipa::ToSchema;

use super::messages::{OWNER_NOT_FOUND, OWNER_REQUIRED};

#[derive(Debug, Clone, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PayoutAccountView {
    pub owner_id: String,
    pub method: String,
    pub account_name: String,
    pub account_number: String,
    pub provider: Option<String>,
    pub branch: Option<String>,
    pub version: i32,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PayoutAccountInput {
    pub method: String,
    pub account_name: String,
    pub account_number: String,
    pub provider: Option<String>,
    pub branch: Option<String>,
    pub expected_version: Option<i32>,
}

fn body<T>(input: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    input.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

fn clean(value: &str, max: usize) -> Result<String> {
    let value = value.trim();
    if value.is_empty() || value.chars().count() > max {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    Ok(value.to_string())
}

fn validate(input: PayoutAccountInput) -> Result<(String, String, String, Option<String>, Option<String>)> {
    if !matches!(input.method.as_str(), "MOBILE_MONEY" | "BANK_TRANSFER") {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    let provider = input.provider.as_deref().map(str::trim).filter(|value| !value.is_empty()).map(|value| clean(value, 100)).transpose()?;
    let branch = input.branch.as_deref().map(str::trim).filter(|value| !value.is_empty()).map(|value| clean(value, 100)).transpose()?;
    Ok((input.method, clean(&input.account_name, 120)?, clean(&input.account_number, 64)?, provider, branch))
}

async fn owner_in_city(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<()> {
    if owner_id.trim().is_empty() {
        return Err(Error::bad_request(OWNER_REQUIRED));
    }
    let active: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM owners WHERE id = $1 AND city_id = $2 AND status = 'ACTIVE')")
        .bind(owner_id)
        .bind(actor.city.code())
        .fetch_one(pool)
        .await?;
    if active {
        Ok(())
    } else {
        Err(Error::not_found(OWNER_NOT_FOUND))
    }
}

pub async fn get(kernel: &Kernel, actor: &Actor, owner_id: &str) -> Result<Option<PayoutAccountView>> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(OWNER_NOT_FOUND));
    }
    actor.require_scoped(BILLING_PAYOUT_DETAILS, Some(owner_id), None)?;
    owner_in_city(kernel.db.pool(), actor, owner_id).await?;
    find(kernel.db.pool(), owner_id).await
}

pub async fn set(kernel: &Kernel, actor: &Actor, owner_id: &str, input: PayoutAccountInput) -> Result<PayoutAccountView> {
    actor.ensure_writable()?;
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(OWNER_NOT_FOUND));
    }
    actor.require_scoped(BILLING_PAYOUT_DETAILS, Some(owner_id), None)?;
    owner_in_city(kernel.db.pool(), actor, owner_id).await?;
    let (method, account_name, account_number, provider, branch) = validate(input.clone())?;
    let pool = kernel.db.pool();
    let existing = find(pool, owner_id).await?;
    if let Some(current) = &existing {
        if input.expected_version.is_some_and(|version| version != current.version) {
            return Err(Error::conflict(super::messages::PAYOUT_VERSION_CONFLICT));
        }
    }
    sqlx::query(
        r#"INSERT INTO owner_payout_accounts (owner_id, city_id, method, account_name, account_number, provider, branch, updated_by_user_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (owner_id) DO UPDATE SET method = EXCLUDED.method, account_name = EXCLUDED.account_name,
             account_number = EXCLUDED.account_number, provider = EXCLUDED.provider, branch = EXCLUDED.branch,
             version = owner_payout_accounts.version + 1, updated_by_user_id = EXCLUDED.updated_by_user_id, updated_at = now()"#,
    )
    .bind(owner_id)
    .bind(actor.city.code())
    .bind(method)
    .bind(account_name)
    .bind(account_number)
    .bind(provider)
    .bind(branch)
    .bind(actor.user_id().as_str())
    .execute(pool)
    .await?;
    find(pool, owner_id).await?.ok_or_else(|| Error::internal("payout account not readable"))
}

pub async fn admin_read(kernel: &Kernel, actor: &Actor, owner_id: &str) -> Result<Option<PayoutAccountView>> {
    actor.require_platform(BILLING_SETTLEMENTS)?;
    owner_in_city(kernel.db.pool(), actor, owner_id).await?;
    find(kernel.db.pool(), owner_id).await
}

async fn find(pool: &PgPool, owner_id: &str) -> Result<Option<PayoutAccountView>> {
    Ok(sqlx::query_as::<_, PayoutAccountView>(
        "SELECT owner_id, method, account_name, account_number, provider, branch, version, updated_at FROM owner_payout_accounts WHERE owner_id = $1",
    )
    .bind(owner_id)
    .fetch_optional(pool)
    .await?)
}

#[utoipa::path(
    get, path = "/api/owner/owners/{ownerId}/payout-account", operation_id = "owner_payout_account_get",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<Option<PayoutAccountView>>), (status = 403, body = ErrorBody))
)]
pub async fn owner_get<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>) -> Result<Json<Envelope<Option<PayoutAccountView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(get(state.kernel(), &actor, &owner_id).await?, id)))
}

#[utoipa::path(
    put, path = "/api/owner/owners/{ownerId}/payout-account", operation_id = "owner_payout_account_set",
    params(("ownerId" = String, Path)), request_body = PayoutAccountInput,
    responses((status = 200, body = Envelope<PayoutAccountView>), (status = 400, body = ErrorBody), (status = 409, body = ErrorBody))
)]
pub async fn owner_set<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>, input: std::result::Result<Json<PayoutAccountInput>, JsonRejection>) -> Result<Json<Envelope<PayoutAccountView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(set(state.kernel(), &actor, &owner_id, body(input)?).await?, id)))
}

#[utoipa::path(
    get, path = "/api/admin/owners/{ownerId}/payout-account", operation_id = "admin_payout_account_get",
    params(("ownerId" = String, Path)),
    responses((status = 200, body = Envelope<Option<PayoutAccountView>>), (status = 403, body = ErrorBody))
)]
pub async fn admin_get<S>(State(state): State<S>, actor: Actor, RequestId(id): RequestId, Path(owner_id): Path<String>) -> Result<Json<Envelope<Option<PayoutAccountView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(admin_read(state.kernel(), &actor, &owner_id).await?, id)))
}
