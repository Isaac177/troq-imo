use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

use crate::catalog::schema::view::RulesView;

#[derive(Debug, Clone, Default, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", default)]
pub struct RuleFields {
    pub listing_types: Option<Vec<String>>,
    pub price_models: Option<Vec<String>>,
    pub price_periods: Option<Vec<String>>,
    pub expiry_days: Option<i32>,
    pub photos_min: Option<i32>,
    pub photos_max: Option<i32>,
    pub moderation_level: Option<String>,
    pub contact_mode: Option<String>,
    pub seller_types: Option<Vec<String>>,
    pub allows_wanted: Option<bool>,
    pub vertical_modules: Option<Vec<String>>,
}

#[derive(Debug, Clone, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategoryTranslationInput {
    pub locale: String,
    pub name: String,
    pub short_name: Option<String>,
    pub description: Option<String>,
    pub seo_title: Option<String>,
    pub seo_description: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateCategoryInput {
    pub parent_id: Option<String>,
    pub slug: String,
    pub icon: Option<String>,
    pub position: Option<i32>,
    pub status: Option<String>,
    pub translations: Vec<CategoryTranslationInput>,
    #[serde(default)]
    pub rules: RuleFields,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCategoryInput {
    pub expected_version: i32,
    pub icon: Option<String>,
    pub position: Option<i32>,
    pub status: Option<String>,
    pub translations: Option<Vec<CategoryTranslationInput>>,
    pub rules: Option<RuleFields>,
    pub inherit: Option<Vec<String>>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ReorderCategoriesInput {
    pub parent_id: Option<String>,
    pub ids: Vec<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CityToggleInput {
    pub city_code: String,
    pub enabled: bool,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SetCategoryCitiesInput {
    pub cities: Vec<CityToggleInput>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct CategoryTreeQuery {
    pub lang: Option<String>,
    pub parent_id: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AdminCategoryQuery {
    pub lang: Option<String>,
    pub status: Option<String>,
    pub q: Option<String>,
    pub parent_id: Option<String>,
    pub roots: Option<bool>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategoryNode {
    pub id: String,
    pub parent_id: Option<String>,
    pub slug: String,
    pub path: String,
    pub level: i16,
    pub icon: String,
    pub position: i32,
    pub name: String,
    pub short_name: Option<String>,
    pub listing_count: i64,
    pub image_url: Option<String>,
    #[schema(no_recursion)]
    pub children: Vec<CategoryNode>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminCategoryItem {
    pub id: String,
    pub parent_id: Option<String>,
    pub slug: String,
    pub path: String,
    pub level: i16,
    pub icon: String,
    pub position: i32,
    pub status: String,
    pub version: i32,
    pub name: String,
    pub child_count: i64,
    pub cities: Vec<String>,
    pub image_url: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategoryTranslationView {
    pub locale: String,
    pub name: String,
    pub short_name: Option<String>,
    pub description: Option<String>,
    pub seo_title: Option<String>,
    pub seo_description: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OwnRulesView {
    pub listing_types: Option<Vec<String>>,
    pub price_models: Option<Vec<String>>,
    pub price_periods: Option<Vec<String>>,
    pub expiry_days: Option<i32>,
    pub photos_min: Option<i32>,
    pub photos_max: Option<i32>,
    pub moderation_level: Option<String>,
    pub contact_mode: Option<String>,
    pub seller_types: Option<Vec<String>>,
    pub allows_wanted: Option<bool>,
    pub vertical_modules: Option<Vec<String>>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminCategoryDetail {
    #[serde(flatten)]
    pub item: AdminCategoryItem,
    pub translations: Vec<CategoryTranslationView>,
    pub own_rules: OwnRulesView,
    pub effective_rules: RulesView,
}
