use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SetCategoryAmenitiesInput {
    pub codes: Vec<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AmenityChoice {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub icon: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AmenityGroupChoice {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub amenities: Vec<AmenityChoice>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategoryAmenitiesView {
    pub own: Vec<String>,
    pub inherited: Vec<String>,
    pub inherited_from: Option<String>,
    pub groups: Vec<AmenityGroupChoice>,
}
