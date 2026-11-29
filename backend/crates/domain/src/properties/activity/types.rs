use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct ActivityQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct ActivityRow {
    pub id: String,
    pub action: String,
    pub resource_type: String,
    pub resource_id: String,
    pub actor_user_id: String,
    pub reason: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ActivityView {
    pub id: String,
    pub action: String,
    pub resource_type: String,
    pub resource_id: String,
    pub by_you: bool,
    pub reason: Option<String>,
    pub created_at: DateTime<Utc>,
}
