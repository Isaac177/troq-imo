use chrono::{DateTime, Utc};
use kernel::numbering::{format_for_city_code, NumberScope};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use utoipa::ToSchema;

use super::types::cdf_optional;

#[derive(Debug, sqlx::FromRow)]
pub struct OfferOwnerRow {
    pub id: String,
    pub record_number: i64,
    pub city_id: String,
    pub owner_id: String,
    pub property_id: Option<String>,
    pub status: String,
    pub category_id: Option<String>,
    pub category_path: Option<String>,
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
    pub region_name_en: Option<String>,
    pub region_name_fr: Option<String>,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub location_precision: Option<String>,
    pub hide_address: bool,
    pub hide_phone: bool,
    pub contact_mode: Option<String>,
    pub attributes: Value,
    pub translations: Value,
    pub title_en: String,
    pub title_fr: String,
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
pub struct PriceView {
    pub model: Option<String>,
    pub cdf: Option<String>,
    pub max_cdf: Option<String>,
    pub usd: Option<String>,
    pub max_usd: Option<String>,
    pub period: String,
    pub unit: Option<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct LocationView {
    pub lat: f64,
    pub lon: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TranslationView {
    pub locale: String,
    pub title: String,
    pub description: String,
    pub origin: String,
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
    pub status: String,
    pub category_id: Option<String>,
    pub category_path: Option<String>,
    pub listing_type: Option<String>,
    pub source_locale: Option<String>,
    pub title: String,
    pub description: String,
    pub translations: Vec<TranslationView>,
    pub price: PriceView,
    pub region_id: Option<String>,
    pub region_name_en: Option<String>,
    pub region_name_fr: Option<String>,
    pub location: Option<LocationView>,
    pub location_precision: Option<String>,
    pub hide_address: bool,
    pub hide_phone: bool,
    pub contact_mode: Option<String>,
    #[schema(value_type = Object)]
    pub attributes: Map<String, Value>,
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

pub fn source_text(translations: &[TranslationView], source_locale: Option<&str>) -> (String, String) {
    source_locale
        .and_then(|code| translations.iter().find(|item| item.locale == code))
        .map(|item| (item.title.clone(), item.description.clone()))
        .unwrap_or_default()
}

impl OfferOwnerRow {
    pub fn into_view(self) -> OfferOwnerView {
        let standalone = self.property_id.is_none();
        let record_number = format_for_city_code(NumberScope::Post, &self.city_id, self.record_number).unwrap_or_default();
        let translations: Vec<TranslationView> = serde_json::from_value(self.translations).unwrap_or_default();
        let (title, description) = source_text(&translations, self.source_locale.as_deref());
        OfferOwnerView {
            standalone,
            record_number,
            title,
            description,
            translations,
            price: PriceView {
                model: self.price_model,
                cdf: cdf_optional(self.price_cdf),
                max_cdf: cdf_optional(self.price_max_cdf),
                usd: cdf_optional(self.price_usd),
                max_usd: cdf_optional(self.price_max_usd),
                period: self.price_period,
                unit: self.price_unit,
            },
            location: self.latitude.zip(self.longitude).map(|(lat, lon)| LocationView { lat, lon }),
            attributes: self.attributes.as_object().cloned().unwrap_or_default(),
            id: self.id,
            city: self.city_id,
            owner_id: self.owner_id,
            property_id: self.property_id,
            status: self.status,
            category_id: self.category_id,
            category_path: self.category_path,
            listing_type: self.listing_type,
            source_locale: self.source_locale,
            region_id: self.region_id,
            region_name_en: self.region_name_en,
            region_name_fr: self.region_name_fr,
            location_precision: self.location_precision,
            hide_address: self.hide_address,
            hide_phone: self.hide_phone,
            contact_mode: self.contact_mode,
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
    #[sqlx(rename = "listing_id")]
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
