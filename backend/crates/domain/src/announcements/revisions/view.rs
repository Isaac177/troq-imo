use chrono::{DateTime, Utc};
use kernel::numbering::{format_for_city_code, NumberScope};
use serde::Serialize;
use serde_json::Value;
use utoipa::ToSchema;

use crate::announcements::types::cdf_optional;

#[derive(Debug, sqlx::FromRow)]
pub struct OfferRevisionRow {
    pub id: String,
    pub record_number: i64,
    pub city_id: String,
    pub owner_id: String,
    pub offer_id: String,
    pub status: String,
    pub title_en: String,
    pub title_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub price_cdf: Option<i64>,
    pub price_on_request: bool,
    pub price_period: String,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    pub offer_kind: String,
    pub property_type: Option<String>,
    pub neighborhood: String,
    pub address_line: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub amenities: Value,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
    pub proposed_by_user_id: String,
    pub decided_by_user_id: Option<String>,
    pub decision_reason_code: Option<String>,
    pub decision_guidance: Option<String>,
    pub decided_at: Option<DateTime<Utc>>,
    pub submitted_at: Option<DateTime<Utc>>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub photo_count: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferRevisionSummaryView {
    pub id: String,
    pub record_number: String,
    pub offer_id: String,
    pub status: String,
    pub title_en: String,
    pub title_fr: String,
    pub price: Option<String>,
    pub price_on_request: bool,
    pub price_period: String,
    pub version: i32,
    pub proposed_by_user_id: String,
    pub decided_by_user_id: Option<String>,
    pub decision_reason_code: Option<String>,
    pub decision_guidance: Option<String>,
    pub decided_at: Option<DateTime<Utc>>,
    pub submitted_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub photo_count: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferRevisionPhotoView {
    pub id: String,
    pub live_media_id: Option<String>,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: String,
    pub alt_fr: String,
    pub file_name: String,
    pub mime_type: String,
    pub size_bytes: i32,
    pub status: String,
    pub source_property_media_id: Option<String>,
    pub url: Option<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferRevisionView {
    pub id: String,
    pub record_number: String,
    pub offer_id: String,
    pub offer_kind: String,
    pub property_id: Option<String>,
    pub property_type: Option<String>,
    pub neighborhood: String,
    pub address_line: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub amenities: Vec<String>,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
    pub status: String,
    pub title_en: String,
    pub title_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub price: Option<String>,
    pub price_on_request: bool,
    pub price_period: String,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    pub proposed_by_user_id: String,
    pub decided_by_user_id: Option<String>,
    pub decision_reason_code: Option<String>,
    pub decision_guidance: Option<String>,
    pub decided_at: Option<DateTime<Utc>>,
    pub submitted_at: Option<DateTime<Utc>>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub photos: Vec<OfferRevisionPhotoView>,
}

impl OfferRevisionRow {
    pub fn into_summary(self) -> OfferRevisionSummaryView {
        let record_number = format_for_city_code(NumberScope::PostRevision, &self.city_id, self.record_number).unwrap_or_default();
        OfferRevisionSummaryView {
            id: self.id,
            record_number,
            offer_id: self.offer_id,
            status: self.status,
            title_en: self.title_en,
            title_fr: self.title_fr,
            price: cdf_optional(self.price_cdf),
            price_on_request: self.price_on_request,
            price_period: self.price_period,
            version: self.version,
            proposed_by_user_id: self.proposed_by_user_id,
            decided_by_user_id: self.decided_by_user_id,
            decision_reason_code: self.decision_reason_code,
            decision_guidance: self.decision_guidance,
            decided_at: self.decided_at,
            submitted_at: self.submitted_at,
            created_at: self.created_at,
            updated_at: self.updated_at,
            photo_count: self.photo_count,
        }
    }

    pub fn into_view(
        self,
        property_id: Option<String>,
        photos: Vec<OfferRevisionPhotoView>,
    ) -> OfferRevisionView {
        let record_number = format_for_city_code(NumberScope::PostRevision, &self.city_id, self.record_number).unwrap_or_default();
        OfferRevisionView {
            id: self.id,
            record_number,
            offer_id: self.offer_id,
            offer_kind: self.offer_kind,
            property_id,
            property_type: self.property_type,
            neighborhood: self.neighborhood,
            address_line: self.address_line,
            latitude: self.latitude,
            longitude: self.longitude,
            amenities: serde_json::from_value(self.amenities).unwrap_or_default(),
            house_rules_en: self.house_rules_en,
            house_rules_fr: self.house_rules_fr,
            pets_policy: self.pets_policy,
            smoking_policy: self.smoking_policy,
            status: self.status,
            title_en: self.title_en,
            title_fr: self.title_fr,
            description_en: self.description_en,
            description_fr: self.description_fr,
            price: cdf_optional(self.price_cdf),
            price_on_request: self.price_on_request,
            price_period: self.price_period,
            area_sqm: self.area_sqm,
            plot_area_sqm: self.plot_area_sqm,
            bedrooms: self.bedrooms,
            bathrooms: self.bathrooms,
            rooms: self.rooms,
            document_type: self.document_type,
            proposed_by_user_id: self.proposed_by_user_id,
            decided_by_user_id: self.decided_by_user_id,
            decision_reason_code: self.decision_reason_code,
            decision_guidance: self.decision_guidance,
            decided_at: self.decided_at,
            submitted_at: self.submitted_at,
            version: self.version,
            created_at: self.created_at,
            updated_at: self.updated_at,
            photos,
        }
    }
}

#[derive(Debug, sqlx::FromRow)]
pub struct RevisionMediaRow {
    pub id: String,
    pub live_media_id: Option<String>,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: String,
    pub alt_fr: String,
    pub file_name: String,
    pub mime_type: String,
    pub size_bytes: i32,
    pub status: String,
    pub source_property_media_id: Option<String>,
    pub storage_key: Option<String>,
}

impl RevisionMediaRow {
    pub fn into_view(self, url: Option<String>) -> OfferRevisionPhotoView {
        OfferRevisionPhotoView {
            id: self.id,
            live_media_id: self.live_media_id,
            position: self.position,
            is_cover: self.is_cover,
            alt_en: self.alt_en,
            alt_fr: self.alt_fr,
            file_name: self.file_name,
            mime_type: self.mime_type,
            size_bytes: self.size_bytes,
            status: self.status,
            source_property_media_id: self.source_property_media_id,
            url,
        }
    }
}
