use chrono::{DateTime, Utc};
use serde::Serialize;
use utoipa::ToSchema;

use super::types::cdf;

#[derive(Debug, sqlx::FromRow)]
pub struct PublicOfferRow {
    pub id: String,
    pub offer_kind: String,
    pub property_type: Option<String>,
    pub title_en: String,
    pub title_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub price_cdf: i64,
    pub price_period: String,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    pub expires_at: Option<DateTime<Utc>>,
    pub published_at: Option<DateTime<Utc>>,
    pub property_name_en: String,
    pub property_name_fr: String,
    pub neighborhood: String,
    pub owner_display_name: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicOfferItem {
    pub id: String,
    pub offer_kind: String,
    pub property_type: Option<String>,
    pub title_en: String,
    pub title_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub price: String,
    pub price_period: String,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub property_name_en: String,
    pub property_name_fr: String,
    pub neighborhood: String,
    pub cover_photo_url: Option<String>,
    pub published_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicOfferDetail {
    pub id: String,
    pub offer_kind: String,
    pub property_type: Option<String>,
    pub title_en: String,
    pub title_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub price: String,
    pub price_period: String,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    pub expires_at: Option<DateTime<Utc>>,
    pub published_at: Option<DateTime<Utc>>,
    pub property_name_en: String,
    pub property_name_fr: String,
    pub neighborhood: String,
    pub owner_display_name: String,
    pub photos: Vec<OfferPhotoView>,
}

impl PublicOfferRow {
    pub fn into_item(self, cover_photo_url: Option<String>) -> PublicOfferItem {
        PublicOfferItem {
            id: self.id,
            offer_kind: self.offer_kind,
            property_type: self.property_type,
            title_en: self.title_en,
            title_fr: self.title_fr,
            description_en: self.description_en,
            description_fr: self.description_fr,
            price: cdf(self.price_cdf),
            price_period: self.price_period,
            area_sqm: self.area_sqm,
            plot_area_sqm: self.plot_area_sqm,
            bedrooms: self.bedrooms,
            property_name_en: self.property_name_en,
            property_name_fr: self.property_name_fr,
            neighborhood: self.neighborhood,
            cover_photo_url,
            published_at: self.published_at,
        }
    }

    pub fn into_detail(self, photos: Vec<OfferPhotoView>) -> PublicOfferDetail {
        PublicOfferDetail {
            id: self.id,
            offer_kind: self.offer_kind,
            property_type: self.property_type,
            title_en: self.title_en,
            title_fr: self.title_fr,
            description_en: self.description_en,
            description_fr: self.description_fr,
            price: cdf(self.price_cdf),
            price_period: self.price_period,
            area_sqm: self.area_sqm,
            plot_area_sqm: self.plot_area_sqm,
            bedrooms: self.bedrooms,
            bathrooms: self.bathrooms,
            rooms: self.rooms,
            document_type: self.document_type,
            expires_at: self.expires_at,
            published_at: self.published_at,
            property_name_en: self.property_name_en,
            property_name_fr: self.property_name_fr,
            neighborhood: self.neighborhood,
            owner_display_name: self.owner_display_name,
            photos,
        }
    }
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OfferPhotoView {
    pub id: String,
    pub position: i32,
    pub is_cover: bool,
    pub alt_en: String,
    pub alt_fr: String,
    pub url: String,
}
