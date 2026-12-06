use chrono::{DateTime, Utc};
use kernel::numbering::{format_for_city_code, NumberScope};
use serde::Serialize;
use utoipa::ToSchema;

use super::owner_view::{OfferOwnerView, PriceView};
use super::public_view::OfferPhotoView;
use super::types::cdf_optional;

#[derive(Debug, sqlx::FromRow)]
pub struct AdminOfferRow {
    pub id: String,
    pub record_number: i64,
    pub city_id: String,
    pub owner_id: String,
    pub property_id: Option<String>,
    pub status: String,
    pub category_id: Option<String>,
    pub category_path: Option<String>,
    pub category_name_en: Option<String>,
    pub category_name_fr: Option<String>,
    pub listing_type: Option<String>,
    pub title_en: String,
    pub title_fr: String,
    pub title: String,
    pub price_model: Option<String>,
    pub price_cdf: Option<i64>,
    pub price_max_cdf: Option<i64>,
    pub price_usd: Option<i64>,
    pub price_max_usd: Option<i64>,
    pub price_period: String,
    pub price_unit: Option<String>,
    pub property_name_en: String,
    pub property_name_fr: String,
    pub owner_name: String,
    pub owner_status: String,
    pub photo_count: i64,
    pub open_reports: i64,
    pub moderation_reason_code: Option<String>,
    pub moderation_flags: serde_json::Value,
    pub version: i32,
    pub published_at: Option<DateTime<Utc>>,
    pub expires_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub pending_revision_id: Option<String>,
    pub pending_revision_version: Option<i32>,
    pub pending_revision_created_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminOfferItem {
    pub id: String,
    pub record_number: String,
    pub city: String,
    pub owner_id: String,
    pub property_id: Option<String>,
    pub status: String,
    pub category_id: Option<String>,
    pub category_path: Option<String>,
    pub category_name_en: Option<String>,
    pub category_name_fr: Option<String>,
    pub listing_type: Option<String>,
    pub title: String,
    pub title_en: String,
    pub title_fr: String,
    pub price: PriceView,
    pub property_name_en: String,
    pub property_name_fr: String,
    pub owner_name: String,
    pub owner_logo_url: Option<String>,
    pub owner_status: String,
    pub photo_count: i64,
    pub open_reports: i64,
    pub cover_photo_url: Option<String>,
    pub moderation_reason_code: Option<String>,
    #[schema(value_type = Object)]
    pub moderation_flags: serde_json::Value,
    pub version: i32,
    pub published_at: Option<DateTime<Utc>>,
    pub expires_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub pending_revision_id: Option<String>,
    pub pending_revision_version: Option<i32>,
    pub pending_revision_created_at: Option<DateTime<Utc>>,
}

impl From<AdminOfferRow> for AdminOfferItem {
    fn from(row: AdminOfferRow) -> Self {
        let record_number = format_for_city_code(NumberScope::Post, &row.city_id, row.record_number).unwrap_or_default();
        Self {
            id: row.id,
            record_number,
            city: row.city_id,
            owner_id: row.owner_id,
            property_id: row.property_id,
            status: row.status,
            category_id: row.category_id,
            category_path: row.category_path,
            category_name_en: row.category_name_en,
            category_name_fr: row.category_name_fr,
            listing_type: row.listing_type,
            title: row.title,
            title_en: row.title_en,
            title_fr: row.title_fr,
            price: PriceView {
                model: row.price_model,
                cdf: cdf_optional(row.price_cdf),
                max_cdf: cdf_optional(row.price_max_cdf),
                usd: cdf_optional(row.price_usd),
                max_usd: cdf_optional(row.price_max_usd),
                period: row.price_period,
                unit: row.price_unit,
            },
            property_name_en: row.property_name_en,
            property_name_fr: row.property_name_fr,
            owner_name: row.owner_name,
            owner_logo_url: None,
            owner_status: row.owner_status,
            photo_count: row.photo_count,
            open_reports: row.open_reports,
            cover_photo_url: None,
            moderation_reason_code: row.moderation_reason_code,
            moderation_flags: row.moderation_flags,
            version: row.version,
            published_at: row.published_at,
            expires_at: row.expires_at,
            created_at: row.created_at,
            updated_at: row.updated_at,
            pending_revision_id: row.pending_revision_id,
            pending_revision_version: row.pending_revision_version,
            pending_revision_created_at: row.pending_revision_created_at,
        }
    }
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminOfferOwnerView {
    pub id: String,
    pub display_name: String,
    pub status: String,
    pub city: String,
    pub primary_user_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminOfferDetail {
    #[serde(flatten)]
    pub offer: OfferOwnerView,
    pub owner: AdminOfferOwnerView,
    pub photos: Vec<OfferPhotoView>,
}

#[derive(Debug, Clone, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminStatusCount {
    pub status: String,
    pub total: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminKindSummary {
    pub listing_type: String,
    pub total: i64,
    pub live: i64,
    pub pending: i64,
    pub draft: i64,
    pub paused: i64,
    pub expired: i64,
    pub removed: i64,
    pub rejected: i64,
    pub changes_requested: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminOffersSummary {
    pub by_listing_type: Vec<AdminKindSummary>,
    pub by_status: Vec<AdminStatusCount>,
    pub reports_open: i64,
}

#[derive(Debug, sqlx::FromRow)]
pub struct AdminReportRow {
    pub id: String,
    #[sqlx(rename = "listing_id")]
    pub offer_id: String,
    pub category_id: Option<String>,
    pub offer_title_en: String,
    pub offer_title_fr: String,
    pub offer_status: String,
    pub owner_id: String,
    pub owner_name: String,
    pub reporter_user_id: String,
    pub reporter_name: String,
    pub reason_code: String,
    pub note: String,
    pub status: String,
    pub resolution_note: String,
    pub resolved_by: Option<String>,
    pub resolved_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferReportCreated {
    pub id: String,
    pub status: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferReportDecision {
    pub id: String,
    pub status: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminReportItem {
    pub id: String,
    pub offer_id: String,
    pub category_id: Option<String>,
    pub offer_title_en: String,
    pub offer_title_fr: String,
    pub offer_status: String,
    pub offer_cover_url: Option<String>,
    pub owner_id: String,
    pub owner_name: String,
    pub reporter_user_id: String,
    pub reporter_name: String,
    pub reason_code: String,
    pub note: String,
    pub status: String,
    pub resolution_note: String,
    pub resolved_by: Option<String>,
    pub resolved_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

impl From<AdminReportRow> for AdminReportItem {
    fn from(row: AdminReportRow) -> Self {
        Self {
            id: row.id,
            offer_id: row.offer_id,
            category_id: row.category_id,
            offer_title_en: row.offer_title_en,
            offer_title_fr: row.offer_title_fr,
            offer_status: row.offer_status,
            offer_cover_url: None,
            owner_id: row.owner_id,
            owner_name: row.owner_name,
            reporter_user_id: row.reporter_user_id,
            reporter_name: row.reporter_name,
            reason_code: row.reason_code,
            note: row.note,
            status: row.status,
            resolution_note: row.resolution_note,
            resolved_by: row.resolved_by,
            resolved_at: row.resolved_at,
            created_at: row.created_at,
        }
    }
}
