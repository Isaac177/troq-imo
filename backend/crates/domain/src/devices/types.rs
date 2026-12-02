use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RegisterDeviceInput {
    pub device_id: Option<String>,
    pub platform: String,
    pub locale: Option<String>,
    pub timezone: Option<String>,
    pub app_version: Option<String>,
    pub device_kind: Option<String>,
    pub push_token: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PreferencesInput {
    #[schema(value_type = Object)]
    pub preferences: serde_json::Map<String, serde_json::Value>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DeviceView {
    pub device_id: String,
    pub platform: String,
    #[schema(value_type = Object)]
    pub preferences: serde_json::Value,
    pub linked: bool,
    pub created: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FavoriteState {
    pub offer_id: String,
    pub favorite: bool,
    pub count: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ViewRecorded {
    pub offer_id: String,
    pub view_count: i32,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct LinkState {
    pub device_id: String,
    pub linked: bool,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DeviceOfferRef {
    #[sqlx(rename = "listing_id")]
    pub offer_id: String,
    pub offer_kind: String,
    pub city: String,
    pub title_en: String,
    pub title_fr: String,
    pub live: bool,
    pub at: DateTime<Utc>,
    pub view_count: Option<i32>,
}

#[derive(Debug, Deserialize, IntoParams, Default)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct DeviceListQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct DeviceRow {
    pub id: String,
    pub platform: String,
    pub preferences: serde_json::Value,
    pub user_id: Option<String>,
}

#[derive(Debug, Clone)]
pub struct ValidDevice {
    pub id: Option<String>,
    pub platform: &'static str,
    pub locale: Option<String>,
    pub timezone: Option<String>,
    pub app_version: Option<String>,
    pub device_kind: Option<&'static str>,
    pub push_token: Option<String>,
}
