use kernel::Money;

pub use super::offer_inputs::{CreateOfferInput, UpdateOfferInput};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

pub const DRAFT: &str = "DRAFT";
pub const PENDING: &str = "PENDING";
pub const LIVE: &str = "LIVE";
pub const PAUSED: &str = "PAUSED";
pub const EXPIRED: &str = "EXPIRED";
pub const REMOVED: &str = "REMOVED";
pub const REJECTED: &str = "REJECTED";
pub const CHANGES_REQUESTED: &str = "CHANGES_REQUESTED";

pub const OWNER_STATUSES: [&str; 8] = [
    DRAFT,
    PENDING,
    LIVE,
    PAUSED,
    EXPIRED,
    REMOVED,
    REJECTED,
    CHANGES_REQUESTED,
];

pub const SALE: &str = "sale";
pub const RENT_LONG: &str = "rent_long";

pub const ANNOUNCEMENT_KINDS: [&str; 2] = [SALE, RENT_LONG];
pub const ONE_TIME: &str = "ONE_TIME";
pub const MONTH: &str = "MONTH";

pub const MODERATION_REASONS: [&str; 7] = [
    "CONTENT_INCOMPLETE",
    "MEDIA_UNSUITABLE",
    "PRICE_UNREALISTIC",
    "WRONG_CATEGORY",
    "DUPLICATE",
    "PROHIBITED_ITEM",
    "OTHER",
];

pub const REPORT_REASONS: [&str; 6] = [
    "SPAM",
    "FRAUD",
    "WRONG_CATEGORY",
    "SOLD",
    "OFFENSIVE",
    "OTHER",
];
pub const OPEN: &str = "OPEN";
pub const REVIEWED: &str = "REVIEWED";
pub const DISMISSED: &str = "DISMISSED";
pub const REPORT_STATUSES: [&str; 3] = [OPEN, REVIEWED, DISMISSED];

pub fn cdf(minor: i64) -> String {
    Money::from_minor(minor).to_wire()
}

pub fn cdf_optional(minor: Option<i64>) -> Option<String> {
    minor.map(cdf)
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct OwnerOfferQuery {
    pub status: Option<String>,
    pub listing_type: Option<String>,
    pub category_id: Option<String>,
    pub property_id: Option<String>,
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct PublicOfferQuery {
    pub seller: Option<String>,
    pub offer_kind: Option<String>,
    pub property_type: Option<String>,
    pub q: Option<String>,
    pub min_price: Option<String>,
    pub max_price: Option<String>,
    pub bedrooms_min: Option<i16>,
    pub furnished: Option<String>,
    pub parking_min: Option<i16>,
    pub amenities: Option<String>,
    pub area_min: Option<f64>,
    pub area_max: Option<f64>,
    pub plot_area_min: Option<f64>,
    pub document_type: Option<String>,
    pub plot_area_max: Option<f64>,
    pub bathrooms_min: Option<i16>,
    pub rooms_min: Option<i16>,
    pub condition: Option<String>,
    pub water: Option<String>,
    pub electricity: Option<String>,
    pub road_access: Option<String>,
    pub pets: Option<String>,
    pub smoking: Option<String>,
    pub neighborhood: Option<String>,
    pub guard: Option<bool>,
    pub fence: Option<bool>,
    pub camera: Option<bool>,
    pub fenced_plot: Option<bool>,
    pub verified_owner: Option<bool>,
    pub posted_within: Option<i16>,
    pub sort: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct ListingListQuery {
    pub category: Option<String>,
    #[serde(rename = "type")]
    pub listing_type: Option<String>,
    pub region: Option<String>,
    pub seller: Option<String>,
    pub q: Option<String>,
    #[serde(rename = "price_min")]
    pub price_min: Option<String>,
    #[serde(rename = "price_max")]
    pub price_max: Option<String>,
    pub sort: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AdminOfferQuery {
    pub property_id: Option<String>,
    pub status: Option<String>,
    pub listing_type: Option<String>,
    pub category_id: Option<String>,
    pub owner: Option<String>,
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AdminReportQuery {
    pub category_id: Option<String>,
    pub status: Option<String>,
    pub reason_code: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams, Default)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct MediaQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams, Default)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct ThreadQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams, Default)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct MessageQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct KindAvailabilityQuery {
    pub property_id: String,
}



#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferActionInput {
    pub expected_version: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferDecisionInput {
    pub decision: String,
    #[serde(default)]
    pub reason_code: Option<String>,
    #[serde(default)]
    pub guidance: Option<String>,
    pub expected_version: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AttachPropertyMediaInput {
    pub property_media_ids: Vec<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AddOfferMediaInput {
    pub file_name: String,
    pub mime_type: String,
    pub content_base64: String,
    #[serde(default)]
    pub alt_en: String,
    #[serde(default)]
    pub alt_fr: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateOfferMediaInput {
    pub expected_version: i32,
    pub alt_en: Option<String>,
    pub alt_fr: Option<String>,
    pub is_cover: Option<bool>,
    pub position: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ReorderOfferMediaInput {
    pub expected_version: i32,
    pub media_ids: Vec<String>,
}

pub use super::revision_inputs::*;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RemoveOfferMediaInput {
    pub expected_version: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SendOfferMessageInput {
    pub body: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateOfferReportInput {
    pub reason_code: String,
    #[serde(default)]
    pub note: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DecideReportInput {
    pub status: String,
    #[serde(default)]
    pub note: Option<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferActionView {
    pub id: String,
    pub status: String,
    pub version: i32,
}
