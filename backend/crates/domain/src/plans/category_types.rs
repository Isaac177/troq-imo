use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Clone, FromRow)]
pub struct LimitRow {
    pub category_id: String,
    pub path: String,
    pub name_en: Option<String>,
    pub name_fr: Option<String>,
    pub weight_hundredths: i32,
    pub active_limit: Option<i32>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PlanCategoryLimitView {
    pub category_id: String,
    pub category_path: String,
    pub name_en: Option<String>,
    pub name_fr: Option<String>,
    pub weight: f64,
    pub active_limit: Option<i32>,
}

impl From<LimitRow> for PlanCategoryLimitView {
    fn from(row: LimitRow) -> Self {
        Self {
            category_id: row.category_id,
            category_path: row.path,
            name_en: row.name_en,
            name_fr: row.name_fr,
            weight: f64::from(row.weight_hundredths) / 100.0,
            active_limit: row.active_limit,
        }
    }
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct CategoryLimitQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategoryLimitInput {
    pub category_id: String,
    pub weight: f64,
    pub active_limit: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SetCategoryLimitsInput {
    pub items: Vec<CategoryLimitInput>,
    pub expected_version: i32,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategoryLimitsSaved {
    pub plan_id: String,
    pub version: i32,
    pub count: i64,
}

#[derive(Debug, Clone, FromRow)]
pub struct UsageCategoryRow {
    pub category_id: String,
    pub path: String,
    pub name_en: Option<String>,
    pub name_fr: Option<String>,
    pub listings: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategoryUsageItem {
    pub category_id: String,
    pub category_path: String,
    pub name_en: Option<String>,
    pub name_fr: Option<String>,
    pub weight: f64,
    pub active_limit: Option<i32>,
    pub listings: i64,
    pub used: f64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategoryUsageView {
    pub plan_code: String,
    pub limit: i32,
    pub used: f64,
    pub items: Vec<CategoryUsageItem>,
}
