use chrono::{DateTime, Utc};
use kernel::numbering::{format_for_city_code, NumberScope};
use serde::Serialize;
use serde_json::{Map, Value};
use utoipa::ToSchema;

use crate::announcements::owner_view::{source_text, LocationView, PriceView, TranslationView};
use crate::announcements::types::cdf_optional;

#[derive(Debug, sqlx::FromRow)]
pub struct OfferRevisionRow {
    pub id: String,
    pub record_number: i64,
    pub city_id: String,
    #[sqlx(rename = "listing_id")]
    pub offer_id: String,
    pub status: String,
    pub category_id: Option<String>,
    pub listing_type: Option<String>,
    pub source_locale: Option<String>,
    pub price_model: Option<String>,
    pub price_cdf: Option<i64>,
    pub price_max_cdf: Option<i64>,
    pub price_usd: Option<i64>,
    pub price_max_usd: Option<i64>,
    pub price_period: String,
    pub price_unit: Option<String>,
    pub region_id: Option<String>,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub location_precision: Option<String>,
    pub hide_address: bool,
    pub hide_phone: bool,
    pub attributes: Value,
    pub title_en: String,
    pub title_fr: String,
    pub translations: Value,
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
    pub category_id: Option<String>,
    pub listing_type: Option<String>,
    pub title: String,
    pub price: PriceView,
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
    pub property_id: Option<String>,
    pub status: String,
    pub category_id: Option<String>,
    pub listing_type: Option<String>,
    pub source_locale: Option<String>,
    pub title: String,
    pub description: String,
    pub translations: Vec<TranslationView>,
    pub price: PriceView,
    pub region_id: Option<String>,
    pub location: Option<LocationView>,
    pub location_precision: Option<String>,
    pub hide_address: bool,
    pub hide_phone: bool,
    #[schema(value_type = Object)]
    pub attributes: Map<String, Value>,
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
    fn price_view(&self) -> PriceView {
        PriceView {
            model: self.price_model.clone(),
            cdf: cdf_optional(self.price_cdf),
            max_cdf: cdf_optional(self.price_max_cdf),
            usd: cdf_optional(self.price_usd),
            max_usd: cdf_optional(self.price_max_usd),
            period: self.price_period.clone(),
            unit: self.price_unit.clone(),
        }
    }

    fn translation_views(&self) -> Vec<TranslationView> {
        serde_json::from_value(self.translations.clone()).unwrap_or_default()
    }

    pub fn into_summary(self) -> OfferRevisionSummaryView {
        let record_number = format_for_city_code(NumberScope::PostRevision, &self.city_id, self.record_number).unwrap_or_default();
        let (title, _) = source_text(&self.translation_views(), self.source_locale.as_deref());
        OfferRevisionSummaryView {
            price: self.price_view(),
            title: if title.is_empty() { self.title_en.clone() } else { title },
            id: self.id,
            record_number,
            offer_id: self.offer_id,
            status: self.status,
            category_id: self.category_id,
            listing_type: self.listing_type,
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

    pub fn into_view(self, property_id: Option<String>, photos: Vec<OfferRevisionPhotoView>) -> OfferRevisionView {
        let record_number = format_for_city_code(NumberScope::PostRevision, &self.city_id, self.record_number).unwrap_or_default();
        let translations = self.translation_views();
        let (title, description) = source_text(&translations, self.source_locale.as_deref());
        OfferRevisionView {
            price: self.price_view(),
            location: self.latitude.zip(self.longitude).map(|(lat, lon)| LocationView { lat, lon }),
            attributes: self.attributes.as_object().cloned().unwrap_or_default(),
            title,
            description,
            translations,
            id: self.id,
            record_number,
            offer_id: self.offer_id,
            property_id,
            status: self.status,
            category_id: self.category_id,
            listing_type: self.listing_type,
            source_locale: self.source_locale,
            region_id: self.region_id,
            location_precision: self.location_precision,
            hide_address: self.hide_address,
            hide_phone: self.hide_phone,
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
