use serde::{Deserialize, Serialize};
use serde_json::Value;
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct MountQuery {
    pub lang: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateMountInput {
    pub attribute_key: Option<String>,
    pub group_key: Option<String>,
    pub position: Option<i32>,
    pub required: Option<String>,
    pub show_on_card: Option<bool>,
    pub card_position: Option<i16>,
    pub show_on_detail: Option<bool>,
    pub filter_position: Option<i32>,
    pub excluded: Option<bool>,
    #[schema(value_type = Option<Object>)]
    pub overrides: Option<Value>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateMountInput {
    pub position: Option<i32>,
    pub required: Option<String>,
    pub show_on_card: Option<bool>,
    pub card_position: Option<i16>,
    pub show_on_detail: Option<bool>,
    pub filter_position: Option<i32>,
    pub excluded: Option<bool>,
    #[schema(value_type = Option<Object>)]
    pub overrides: Option<Value>,
    pub clear: Option<Vec<String>>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct MountView {
    pub id: String,
    pub category_id: String,
    pub attribute_key: Option<String>,
    pub group_key: Option<String>,
    pub label: String,
    pub position: i32,
    pub required: String,
    pub show_on_card: bool,
    pub card_position: Option<i16>,
    pub show_on_detail: bool,
    pub filter_position: Option<i32>,
    pub excluded: bool,
    #[schema(value_type = Object)]
    pub overrides: Value,
}
