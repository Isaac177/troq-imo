use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Clone, Deserialize, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RuleLabel {
    pub locale: String,
    pub label: String,
}

#[derive(Debug, Clone, FromRow)]
pub struct RuleRecord {
    pub id: String,
    pub category_id: String,
    pub rule_type: String,
    pub locale: Option<String>,
    pub value_text: Option<String>,
    pub min_value: Option<f64>,
    pub max_value: Option<f64>,
    pub action: String,
    pub status: String,
    pub position: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateRuleInput {
    pub rule_type: String,
    pub locale: Option<String>,
    pub value_text: Option<String>,
    pub min_value: Option<f64>,
    pub max_value: Option<f64>,
    pub action: Option<String>,
    pub position: Option<i32>,
    pub labels: Option<Vec<RuleLabel>>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateRuleInput {
    pub value_text: Option<String>,
    pub min_value: Option<f64>,
    pub max_value: Option<f64>,
    pub action: Option<String>,
    pub status: Option<String>,
    pub position: Option<i32>,
    pub labels: Option<Vec<RuleLabel>>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct RuleQuery {
    pub rule_type: Option<String>,
    pub status: Option<String>,
    pub q: Option<String>,
    pub inherited: Option<bool>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RuleView {
    pub id: String,
    pub category_id: String,
    pub rule_type: String,
    pub locale: Option<String>,
    pub value_text: Option<String>,
    pub min_value: Option<f64>,
    pub max_value: Option<f64>,
    pub action: String,
    pub status: String,
    pub position: i32,
    pub inherited: bool,
    pub labels: Vec<RuleLabel>,
}

impl RuleView {
    pub fn from_record(record: RuleRecord, inherited: bool, labels: Vec<RuleLabel>) -> Self {
        Self {
            id: record.id,
            category_id: record.category_id,
            rule_type: record.rule_type,
            locale: record.locale,
            value_text: record.value_text,
            min_value: record.min_value,
            max_value: record.max_value,
            action: record.action,
            status: record.status,
            position: record.position,
            inherited,
            labels,
        }
    }
}
