use std::collections::HashMap;

use serde::{Deserialize, Serialize};
use serde_json::Value;
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Clone, Deserialize, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OptionLabel {
    pub locale: String,
    pub label: String,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct PublicOptionQuery {
    pub lang: Option<String>,
    pub parent: Option<String>,
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AdminOptionQuery {
    pub lang: Option<String>,
    pub parent: Option<String>,
    pub q: Option<String>,
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct OptionSetQuery {
    pub q: Option<String>,
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateOptionSetInput {
    pub key: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateOptionSetInput {
    pub expected_version: i32,
    pub status: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateOptionInput {
    pub code: String,
    pub parent_set_key: Option<String>,
    pub parent_code: Option<String>,
    pub position: Option<i32>,
    #[schema(value_type = Option<Object>)]
    pub meta: Option<Value>,
    pub labels: Vec<OptionLabel>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateOptionInput {
    pub code: Option<String>,
    pub parent_set_key: Option<String>,
    pub parent_code: Option<String>,
    pub clear_parent: Option<bool>,
    pub position: Option<i32>,
    pub status: Option<String>,
    #[schema(value_type = Option<Object>)]
    pub meta: Option<Value>,
    pub labels: Option<Vec<OptionLabel>>,
}

#[derive(Debug, Clone, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ImportOptionRow {
    pub code: String,
    pub parent_code: Option<String>,
    pub position: Option<i32>,
    #[schema(value_type = Option<Object>)]
    pub meta: Option<Value>,
    pub labels: HashMap<String, String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ImportOptionsInput {
    pub parent_set_key: Option<String>,
    pub rows: Vec<ImportOptionRow>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ImportResult {
    pub created: i64,
    pub updated: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminOptionSetItem {
    pub id: String,
    pub key: String,
    pub status: String,
    pub version: i32,
    pub option_count: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminOptionItem {
    pub id: String,
    pub code: String,
    pub parent_set_key: Option<String>,
    pub parent_code: Option<String>,
    pub position: i32,
    pub status: String,
    #[schema(value_type = Object)]
    pub meta: Value,
    pub label: String,
    pub labels: Vec<OptionLabel>,
}
