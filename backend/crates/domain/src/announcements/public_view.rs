use chrono::{DateTime, Utc};
use kernel::numbering::{format_for_city_code, NumberScope};
use serde::Serialize;
use utoipa::ToSchema;

use super::types::cdf_optional;

#[derive(Debug, sqlx::FromRow)]
pub struct PublicOfferRow {
    pub id: String,
    pub record_number: i64,
    pub offer_kind: String,
    pub property_type: Option<String>,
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
    pub property_name_en: String,
    pub property_name_fr: String,
    pub neighborhood: String,
    pub city: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub amenities: serde_json::Value,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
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
    pub owner_id: String,
    pub owner_display_name: String,
    pub owner_since: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicAmenityView {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub group_code: String,
    pub group_name_en: String,
    pub group_name_fr: String,
    pub icon: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicOfferItem {
    pub id: String,
    pub record_number: String,
    pub offer_kind: String,
    pub property_type: Option<String>,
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
    pub property_name_en: String,
    pub property_name_fr: String,
    pub neighborhood: String,
    pub city: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub furnished_state: Option<String>,
    pub parking_spaces: Option<i16>,
    pub available_from: Option<String>,
    pub amenities: Vec<PublicAmenityView>,
    pub cover_photo_url: Option<String>,
    pub published_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicOfferDetail {
    pub id: String,
    pub record_number: String,
    pub offer_kind: String,
    pub property_type: Option<String>,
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
    pub property_name_en: String,
    pub property_name_fr: String,
    pub neighborhood: String,
    pub owner_id: String,
    pub owner_display_name: String,
    pub owner_since: Option<DateTime<Utc>>,
    pub owner_verified: bool,
    pub city: String,
    pub latitude: Option<f64>,
    pub longitude: Option<f64>,
    pub amenities: Vec<PublicAmenityView>,
    pub house_rules_en: String,
    pub house_rules_fr: String,
    pub pets_policy: Option<String>,
    pub smoking_policy: Option<String>,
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
    pub photos: Vec<OfferPhotoView>,
    pub contact_mask: Option<String>,
}

impl PublicOfferRow {
    pub fn into_item(
        self,
        cover_photo_url: Option<String>,
        amenities: Vec<PublicAmenityView>,
    ) -> PublicOfferItem {
        let (latitude, longitude) = approximate_point(self.latitude, self.longitude);
        let record_number = format_for_city_code(NumberScope::Post, &self.city, self.record_number).unwrap_or_default();
        PublicOfferItem {
            id: self.id,
            record_number,
            offer_kind: self.offer_kind,
            property_type: self.property_type,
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
            property_name_en: self.property_name_en,
            property_name_fr: self.property_name_fr,
            neighborhood: self.neighborhood,
            city: self.city,
            latitude,
            longitude,
            furnished_state: self.furnished_state,
            parking_spaces: self.parking_spaces,
            available_from: self.available_from,
            amenities,
            cover_photo_url,
            published_at: self.published_at,
        }
    }

    pub fn into_detail(
        self,
        photos: Vec<OfferPhotoView>,
        amenities: Vec<PublicAmenityView>,
    ) -> PublicOfferDetail {
        let (latitude, longitude) = approximate_point(self.latitude, self.longitude);
        let record_number = format_for_city_code(NumberScope::Post, &self.city, self.record_number).unwrap_or_default();
        PublicOfferDetail {
            id: self.id,
            record_number,
            offer_kind: self.offer_kind,
            property_type: self.property_type,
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
            property_name_en: self.property_name_en,
            property_name_fr: self.property_name_fr,
            neighborhood: self.neighborhood,
            owner_id: self.owner_id,
            owner_display_name: self.owner_display_name,
            owner_since: self.owner_since,
            owner_verified: self.verification_status == "VERIFIED",
            city: self.city,
            latitude,
            longitude,
            amenities,
            house_rules_en: self.house_rules_en,
            house_rules_fr: self.house_rules_fr,
            pets_policy: self.pets_policy,
            smoking_policy: self.smoking_policy,
            furnished_state: self.furnished_state,
            parking_spaces: self.parking_spaces,
            floor_number: self.floor_number,
            total_floors: self.total_floors,
            year_built: self.year_built,
            building_condition: self.building_condition,
            water_supply: self.water_supply,
            electricity_supply: self.electricity_supply,
            has_guard: self.has_guard,
            has_fence: self.has_fence,
            has_camera: self.has_camera,
            fenced_plot: self.fenced_plot,
            road_access: self.road_access,
            distance_to_main_road_m: self.distance_to_main_road_m,
            available_from: self.available_from,
            deposit_months: self.deposit_months,
            minimum_lease_months: self.minimum_lease_months,
            photos,
            contact_mask: None,
        }
    }
}

pub fn approximate_point(
    latitude: Option<f64>,
    longitude: Option<f64>,
) -> (Option<f64>, Option<f64>) {
    match (latitude, longitude) {
        (Some(lat), Some(lng)) => {
            let step = 0.0027;
            let lng_step = if lat.abs() < 89.0 {
                step / lat.to_radians().cos().abs()
            } else {
                step
            };
            (
                Some((lat / step).round() * step),
                Some((lng / lng_step).round() * lng_step),
            )
        }
        _ => (None, None),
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
    pub alt: String,
    pub url: String,
    pub thumbnail_url: String,
    pub card_url: String,
    pub srcset: String,
    pub width: Option<i32>,
    pub height: Option<i32>,
}
