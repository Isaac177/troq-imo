use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

pub const PROPERTY_STATUSES: [&str; 6] = [
    "DRAFT",
    "APPROVED",
    "PUBLISHED",
    "PAUSED",
    "SUSPENDED",
    "ARCHIVED",
];

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct PropertyListQuery {
    pub status: Option<String>,
    pub owner_id: Option<String>,
    pub search: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreatePropertyInput {
    pub owner_id: String,
    pub timezone: String,
    pub name_en: String,
    pub name_fr: String,
    #[serde(default)]
    pub description_en: String,
    #[serde(default)]
    pub description_fr: String,
    #[serde(default)]
    pub neighborhood: String,
    #[serde(default)]
    pub amenities: Vec<String>,
    #[serde(default)]
    pub house_rules_en: String,
    #[serde(default)]
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
    #[serde(default)]
    pub guest_contact_phone: String,
    #[serde(default)]
    pub guest_contact_email: String,
    #[serde(default)]
    pub address_line: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub property_type: Option<String>,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    pub furnished_state: Option<String>,
    pub parking_spaces: Option<i16>,
    pub floor_number: Option<i16>,
    pub total_floors: Option<i16>,
    pub year_built: Option<i16>,
    pub building_condition: Option<String>,
    pub water_supply: Option<String>,
    pub electricity_supply: Option<String>,
    pub has_guard: Option<bool>,
    pub has_fence: Option<bool>,
    pub has_camera: Option<bool>,
    pub fenced_plot: Option<bool>,
    pub road_access: Option<String>,
    pub distance_to_main_road_m: Option<i32>,
    pub available_from: Option<String>,
    pub deposit_months: Option<i16>,
    pub minimum_lease_months: Option<i16>,
    pub idempotency_key: Option<String>,
    #[serde(default)]
    pub category_id: Option<String>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PropertyView {
    pub id: String,
    #[serde(rename = "ownerId")]
    pub operator_id: String,
    pub city: String,
    pub category_id: String,
    pub timezone: String,
    pub status: String,
    pub published_revision: i32,
    pub name_en: String,
    pub name_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub address_line: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub neighborhood: String,
    pub check_in_from: Option<String>,
    pub check_in_until: Option<String>,
    pub check_out_by: Option<String>,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
    pub guest_contact_phone: String,
    pub guest_contact_email: String,
    pub effective_guest_contact_phone: String,
    pub effective_guest_contact_email: String,
    pub amenities: serde_json::Value,
    pub property_type: Option<String>,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    pub furnished_state: Option<String>,
    pub parking_spaces: Option<i16>,
    pub floor_number: Option<i16>,
    pub total_floors: Option<i16>,
    pub year_built: Option<i16>,
    pub building_condition: Option<String>,
    pub water_supply: Option<String>,
    pub electricity_supply: Option<String>,
    pub has_guard: Option<bool>,
    pub has_fence: Option<bool>,
    pub has_camera: Option<bool>,
    pub fenced_plot: Option<bool>,
    pub road_access: Option<String>,
    pub distance_to_main_road_m: Option<i32>,
    pub available_from: Option<String>,
    pub deposit_months: Option<i16>,
    pub minimum_lease_months: Option<i16>,
    pub verification_status: String,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub cover_media_id: Option<String>,
    pub cover_media_version: Option<i32>,
    pub cover_media_mime: Option<String>,
    pub unit_type_count: i64,
    pub unit_count: i64,
    pub from_amount: Option<String>,
    pub photo_count: i64,
    pub open_reservations: i64,
    pub pending_requests: i64,
    #[serde(skip)]
    pub record_seq: i64,
    #[sqlx(skip)]
    pub record_number: String,
    #[sqlx(skip)]
    pub completeness: crate::properties::completeness::PropertyCompleteness,
}
