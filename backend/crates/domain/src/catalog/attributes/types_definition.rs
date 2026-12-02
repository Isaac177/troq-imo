use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Clone, Deserialize, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AttributeTranslation {
    pub locale: String,
    pub label: String,
    pub help: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateDefinitionInput {
    pub key: String,
    pub group_key: String,
    pub value_type: String,
    pub unit: Option<String>,
    pub option_set_key: Option<String>,
    pub depends_on_key: Option<String>,
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub step: Option<f64>,
    pub max_length: Option<i32>,
    pub pattern: Option<String>,
    pub filterable: Option<String>,
    pub searchable_weight: Option<i16>,
    pub sortable: Option<bool>,
    pub sensitive: Option<bool>,
    pub fact: Option<bool>,
    pub ai_hint: Option<String>,
    pub position: Option<i32>,
    pub translations: Vec<AttributeTranslation>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateDefinitionInput {
    pub expected_version: i32,
    pub key: Option<String>,
    pub value_type: Option<String>,
    pub group_key: Option<String>,
    pub unit: Option<String>,
    pub option_set_key: Option<String>,
    pub depends_on_key: Option<String>,
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub step: Option<f64>,
    pub max_length: Option<i32>,
    pub pattern: Option<String>,
    pub filterable: Option<String>,
    pub searchable_weight: Option<i16>,
    pub sortable: Option<bool>,
    pub sensitive: Option<bool>,
    pub fact: Option<bool>,
    pub ai_hint: Option<String>,
    pub position: Option<i32>,
    pub status: Option<String>,
    pub translations: Option<Vec<AttributeTranslation>>,
    pub clear: Option<Vec<String>>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct DefinitionQuery {
    pub lang: Option<String>,
    pub q: Option<String>,
    pub group_key: Option<String>,
    pub value_type: Option<String>,
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminDefinitionItem {
    pub id: String,
    pub key: String,
    pub group_key: String,
    pub value_type: String,
    pub unit: Option<String>,
    pub option_set_key: Option<String>,
    pub depends_on_key: Option<String>,
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub step: Option<f64>,
    pub max_length: Option<i32>,
    pub pattern: Option<String>,
    pub filterable: String,
    pub searchable_weight: i16,
    pub sortable: bool,
    pub sensitive: bool,
    pub fact: bool,
    pub ai_hint: Option<String>,
    pub position: i32,
    pub status: String,
    pub version: i32,
    pub label: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminDefinitionDetail {
    #[serde(flatten)]
    pub item: AdminDefinitionItem,
    pub translations: Vec<AttributeTranslation>,
    pub mount_count: i64,
}
