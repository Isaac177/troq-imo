use chrono::{DateTime, Utc};
use kernel::numbering::{format_for_city_code, NumberScope};
use serde::Serialize;
use utoipa::ToSchema;

use super::types::cdf_optional;

#[derive(Debug, sqlx::FromRow)]
pub struct OfferOwnerRow {
    pub id: String,
    pub record_number: i64,
    pub city_id: String,
    pub owner_id: String,
    pub property_id: Option<String>,
    pub offer_kind: String,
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
    pub expires_at: Option<DateTime<Utc>>,
    pub published_at: Option<DateTime<Utc>>,
    pub paused_at: Option<DateTime<Utc>>,
    pub removed_at: Option<DateTime<Utc>>,
    pub reminder_sent_at: Option<DateTime<Utc>>,
    pub moderation_reason_code: Option<String>,
    pub moderation_guidance: Option<String>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub property_name_en: Option<String>,
    pub property_name_fr: Option<String>,
    pub property_type: Option<String>,
    pub neighborhood: String,
    pub address_line: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub amenities: serde_json::Value,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
    pub effective_area_sqm: Option<f64>,
    pub effective_plot_area_sqm: Option<f64>,
    pub effective_bedrooms: Option<i16>,
    pub effective_bathrooms: Option<i16>,
    pub effective_rooms: Option<i16>,
    pub effective_document_type: Option<String>,
    pub photo_count: i64,
    pub contact_count: i64,
    pub conflicting_offer_id: Option<String>,
    pub conflicting_offer_kind: Option<String>,
    pub conflicting_offer_status: Option<String>,
    pub pending_revision_id: Option<String>,
    pub pending_revision_version: Option<i32>,
    pub pending_revision_created_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferOwnerView {
    pub id: String,
    pub record_number: String,
    pub city: String,
    pub owner_id: String,
    pub property_id: Option<String>,
    pub standalone: bool,
    pub offer_kind: String,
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
    pub expires_at: Option<DateTime<Utc>>,
    pub published_at: Option<DateTime<Utc>>,
    pub paused_at: Option<DateTime<Utc>>,
    pub removed_at: Option<DateTime<Utc>>,
    pub reminder_sent_at: Option<DateTime<Utc>>,
    pub moderation_reason_code: Option<String>,
    pub moderation_guidance: Option<String>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub property_name_en: Option<String>,
    pub property_name_fr: Option<String>,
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
    pub effective_area_sqm: Option<f64>,
    pub effective_plot_area_sqm: Option<f64>,
    pub effective_bedrooms: Option<i16>,
    pub effective_bathrooms: Option<i16>,
    pub effective_rooms: Option<i16>,
    pub effective_document_type: Option<String>,
    pub photo_count: i64,
    pub contact_count: i64,
    pub cover_photo_url: Option<String>,
    pub conflicting_offer_id: Option<String>,
    pub conflicting_offer_kind: Option<String>,
    pub conflicting_offer_status: Option<String>,
    pub pending_revision_id: Option<String>,
    pub pending_revision_version: Option<i32>,
    pub pending_revision_created_at: Option<DateTime<Utc>>,
}

impl OfferOwnerRow {
    pub fn into_view(self) -> OfferOwnerView {
        let standalone = self.property_id.is_none();
        let amenities = serde_json::from_value(self.amenities).unwrap_or_default();
        let record_number = format_for_city_code(NumberScope::Post, &self.city_id, self.record_number).unwrap_or_default();
        OfferOwnerView {
            standalone,
            amenities,
            id: self.id,
            record_number,
            city: self.city_id,
            owner_id: self.owner_id,
            property_id: self.property_id,
            offer_kind: self.offer_kind,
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
            expires_at: self.expires_at,
            published_at: self.published_at,
            paused_at: self.paused_at,
            removed_at: self.removed_at,
            reminder_sent_at: self.reminder_sent_at,
            moderation_reason_code: self.moderation_reason_code,
            moderation_guidance: self.moderation_guidance,
            version: self.version,
            created_at: self.created_at,
            updated_at: self.updated_at,
            property_name_en: self.property_name_en,
            property_name_fr: self.property_name_fr,
            property_type: self.property_type,
            neighborhood: self.neighborhood,
            address_line: self.address_line,
            latitude: self.latitude,
            longitude: self.longitude,
            house_rules_en: self.house_rules_en,
            house_rules_fr: self.house_rules_fr,
            pets_policy: self.pets_policy,
            smoking_policy: self.smoking_policy,
            effective_area_sqm: self.effective_area_sqm,
            effective_plot_area_sqm: self.effective_plot_area_sqm,
            effective_bedrooms: self.effective_bedrooms,
            effective_bathrooms: self.effective_bathrooms,
            effective_rooms: self.effective_rooms,
            effective_document_type: self.effective_document_type,
            photo_count: self.photo_count,
            contact_count: self.contact_count,
            cover_photo_url: None,
            conflicting_offer_id: self.conflicting_offer_id,
            conflicting_offer_kind: self.conflicting_offer_kind,
            conflicting_offer_status: self.conflicting_offer_status,
            pending_revision_id: self.pending_revision_id,
            pending_revision_version: self.pending_revision_version,
            pending_revision_created_at: self.pending_revision_created_at,
        }
    }
}

#[derive(Debug, sqlx::FromRow)]
pub struct OfferThreadRow {
    pub id: String,
    pub offer_id: String,
    pub owner_id: String,
    pub buyer_user_id: String,
    pub buyer_name: String,
    pub created_at: DateTime<Utc>,
    pub last_message_at: DateTime<Utc>,
    pub message_count: i64,
    pub unread_count: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferThreadView {
    pub id: String,
    pub offer_id: String,
    pub owner_id: String,
    pub buyer_user_id: String,
    pub buyer_name: String,
    pub created_at: DateTime<Utc>,
    pub last_message_at: DateTime<Utc>,
    pub message_count: i64,
    pub unread_count: i64,
}

impl From<OfferThreadRow> for OfferThreadView {
    fn from(row: OfferThreadRow) -> Self {
        Self {
            id: row.id,
            offer_id: row.offer_id,
            owner_id: row.owner_id,
            buyer_user_id: row.buyer_user_id,
            buyer_name: row.buyer_name,
            created_at: row.created_at,
            last_message_at: row.last_message_at,
            message_count: row.message_count,
            unread_count: row.unread_count,
        }
    }
}

#[derive(Debug, Clone, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferMessageView {
    pub id: String,
    pub thread_id: String,
    pub sender_role: String,
    pub sender_user_id: String,
    pub body: String,
    pub created_at: DateTime<Utc>,
    pub read_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferContactCountView {
    pub offer_id: String,
    pub contact_count: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferThreadMessages {
    pub thread: OfferThreadView,
    pub messages: kernel::Page<OfferMessageView>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferWhatsappView {
    pub whatsapp_number: String,
}
