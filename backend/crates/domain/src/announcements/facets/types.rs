use serde::Serialize;
use utoipa::ToSchema;

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetOption {
    pub value: String,
    pub count: i64,
    pub selected: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetThreshold {
    pub value: i32,
    pub count: i64,
    pub selected: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetBucket {
    pub from: f64,
    pub to: f64,
    pub count: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetRange {
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub selected_min: Option<f64>,
    pub selected_max: Option<f64>,
    pub buckets: Vec<FacetBucket>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetFlag {
    pub code: String,
    pub count: i64,
    pub selected: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetAmenity {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub group_code: String,
    pub group_name_en: String,
    pub group_name_fr: String,
    pub icon: String,
    pub count: i64,
    pub selected: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferFacets {
    pub total: i64,
    pub offer_kind: Vec<FacetOption>,
    pub property_type: Vec<FacetOption>,
    pub furnished: Vec<FacetOption>,
    pub condition: Vec<FacetOption>,
    pub water: Vec<FacetOption>,
    pub electricity: Vec<FacetOption>,
    pub road_access: Vec<FacetOption>,
    pub document_type: Vec<FacetOption>,
    pub pets: Vec<FacetOption>,
    pub smoking: Vec<FacetOption>,
    pub neighborhood: Vec<FacetOption>,
    pub bedrooms: Vec<FacetThreshold>,
    pub bathrooms: Vec<FacetThreshold>,
    pub rooms: Vec<FacetThreshold>,
    pub parking: Vec<FacetThreshold>,
    pub posted_within: Vec<FacetThreshold>,
    pub price: FacetRange,
    pub area: FacetRange,
    pub plot_area: FacetRange,
    pub flags: Vec<FacetFlag>,
    pub amenities: Vec<FacetAmenity>,
}
