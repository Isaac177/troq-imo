use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Clone, Deserialize, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct GroupTranslation {
    pub locale: String,
    pub label: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateGroupInput {
    pub key: String,
    pub position: Option<i32>,
    pub translations: Vec<GroupTranslation>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateGroupInput {
    pub key: Option<String>,
    pub position: Option<i32>,
    pub status: Option<String>,
    pub translations: Option<Vec<GroupTranslation>>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct GroupQuery {
    pub lang: Option<String>,
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminGroupView {
    pub id: String,
    pub key: String,
    pub position: i32,
    pub status: String,
    pub label: String,
    pub translations: Vec<GroupTranslation>,
}
