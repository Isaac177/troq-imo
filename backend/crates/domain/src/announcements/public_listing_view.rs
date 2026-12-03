use chrono::{DateTime, Utc};
use serde::Serialize;
use serde_json::Value;
use utoipa::ToSchema;

use super::owner_view::{LocationView, PriceView};
use super::public_view::OfferPhotoView;

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct BreadcrumbView {
    pub id: String,
    pub slug: String,
    pub name: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicCategoryView {
    pub id: String,
    pub path: String,
    pub name: String,
    pub breadcrumb: Vec<BreadcrumbView>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicRegionRef {
    pub id: String,
    pub name: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicAttributeView {
    pub key: String,
    pub label: String,
    #[schema(value_type = Object)]
    pub value: Value,
    pub display: String,
    pub group_key: String,
    pub unit: Option<String>,
    pub fact: bool,
    pub on_card: bool,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicGroupView {
    pub key: String,
    pub label: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SellerBadgeView {
    pub id: String,
    pub seller_type: String,
    pub display_name: String,
    pub since: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicListingDetail {
    pub id: String,
    pub record_number: String,
    pub title: String,
    pub description: String,
    pub language: String,
    pub translated_from: Option<String>,
    pub translations_available: Vec<String>,
    pub price: PriceView,
    pub category: PublicCategoryView,
    pub listing_type: Option<String>,
    pub city: String,
    pub region: Option<PublicRegionRef>,
    pub location: Option<LocationView>,
    pub location_precision: Option<String>,
    pub photos: Vec<OfferPhotoView>,
    pub groups: Vec<PublicGroupView>,
    pub attributes: Vec<PublicAttributeView>,
    pub seller: SellerBadgeView,
    pub contact_mode: Option<String>,
    pub contact_mask: Option<String>,
    pub address_hidden: bool,
    pub phone_hidden: bool,
    pub resume_access: Option<crate::applications::ResumeAccess>,
    pub status: String,
    pub published_at: Option<DateTime<Utc>>,
    pub expires_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicListingItem {
    pub id: String,
    pub record_number: String,
    pub title: String,
    pub language: String,
    pub price: PriceView,
    pub category_id: String,
    pub category_path: String,
    pub listing_type: Option<String>,
    pub city: String,
    pub region: Option<PublicRegionRef>,
    pub cover_photo_url: Option<String>,
    pub seller_type: String,
    pub published_at: Option<DateTime<Utc>>,
}
