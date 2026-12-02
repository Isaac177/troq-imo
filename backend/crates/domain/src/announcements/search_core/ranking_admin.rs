use std::collections::HashMap;

use axum::extract::rejection::JsonRejection;
use axum::extract::{Json, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::codes::MALFORMED_REQUEST;
use kernel::error::{Error, ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::permissions::names::PROMOTIONS_WRITE;
use serde::{Deserialize, Serialize};
use serde_json::json;
use sqlx::PgPool;
use utoipa::ToSchema;

use super::messages::{RANKING_SETTING_INVALID, RANKING_SETTING_UNKNOWN};
use super::ranking::{self, RankingWeights};
use super::ranking_catalog::{find, within, SETTINGS};

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RankingSettingView {
    pub key: String,
    pub group: String,
    pub value: f64,
    pub default: f64,
    pub min: f64,
    pub max: f64,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RankingSettingsInput {
    pub values: HashMap<String, f64>,
}

async fn current(pool: &PgPool) -> Result<Vec<RankingSettingView>> {
    let stored: HashMap<String, f64> = sqlx::query_as::<_, (String, f64)>("SELECT key, value::float8 FROM listing_ranking_settings")
        .fetch_all(pool)
        .await?
        .into_iter()
        .collect();
    Ok(SETTINGS
        .iter()
        .map(|item| RankingSettingView {
            key: item.key.to_string(),
            group: item.group.to_string(),
            value: stored.get(item.key).copied().unwrap_or(item.default),
            default: item.default,
            min: item.min,
            max: item.max,
        })
        .collect())
}

fn validate(values: &HashMap<String, f64>) -> Result<()> {
    for (key, value) in values {
        let item = find(key).ok_or_else(|| Error::bad_request(RANKING_SETTING_UNKNOWN).with_params(json!({ "key": key })))?;
        if !within(item, *value) {
            return Err(Error::bad_request(RANKING_SETTING_INVALID).with_params(json!({ "key": key, "min": item.min, "max": item.max })));
        }
    }
    RankingWeights::from_settings(values).map(|_| ()).map_err(|setting| Error::bad_request(RANKING_SETTING_INVALID).with_params(json!({ "key": setting.key })))
}

pub async fn list_service(pool: &PgPool, actor: &Actor) -> Result<Vec<RankingSettingView>> {
    actor.require_platform(PROMOTIONS_WRITE)?;
    current(pool).await
}

pub async fn save_service(pool: &PgPool, actor: &Actor, input: RankingSettingsInput) -> Result<Vec<RankingSettingView>> {
    actor.require_platform(PROMOTIONS_WRITE)?;
    validate(&input.values)?;
    let mut tx = pool.begin().await?;
    for (key, value) in &input.values {
        sqlx::query(
            "INSERT INTO listing_ranking_settings (key, value, updated_at) VALUES ($1, round($2::float8::numeric, 3), now()) \
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()",
        )
        .bind(key)
        .bind(value)
        .execute(&mut *tx)
        .await?;
    }
    tx.commit().await?;
    ranking::invalidate();
    current(pool).await
}

#[utoipa::path(
    get, path = "/api/admin/listing-ranking", operation_id = "admin_listing_ranking_list", tag = "listings",
    responses((status = 200, body = Envelope<Vec<RankingSettingView>>), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId) -> Result<Json<Envelope<Vec<RankingSettingView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let data = list_service(state.kernel().db.pool(), &actor).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/listing-ranking", operation_id = "admin_listing_ranking_save", tag = "listings",
    request_body = RankingSettingsInput,
    responses((status = 200, body = Envelope<Vec<RankingSettingView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn save<S>(
    State(state): State<S>,
    actor: Actor,
    RequestId(request_id): RequestId,
    input: std::result::Result<Json<RankingSettingsInput>, JsonRejection>,
) -> Result<Json<Envelope<Vec<RankingSettingView>>>>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let Json(input) = input.map_err(|_| Error::bad_request(MALFORMED_REQUEST))?;
    let data = save_service(state.kernel().db.pool(), &actor, input).await?;
    Ok(Json(Envelope::ok(data, request_id)))
}
