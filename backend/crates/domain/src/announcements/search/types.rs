use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct SuggestQuery {
    pub q: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SuggestOffer {
    pub id: String,
    pub title_en: String,
    pub title_fr: String,
    pub neighborhood: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SuggestNeighborhood {
    pub value: String,
    pub count: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SuggestType {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub count: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferSuggestions {
    pub offers: Vec<SuggestOffer>,
    pub neighborhoods: Vec<SuggestNeighborhood>,
    pub property_types: Vec<SuggestType>,
}
