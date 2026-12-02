use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, sqlx::FromRow)]
pub struct CityRecord {
    pub code: String,
    pub country_code: String,
    pub name_en: String,
    pub name_fr: String,
    pub timezone: String,
    pub default_language: String,
    pub active: bool,
    pub launched_at: Option<DateTime<Utc>>,
    pub center_lat: Option<f64>,
    pub center_lon: Option<f64>,
    pub bounds_south: Option<f64>,
    pub bounds_west: Option<f64>,
    pub bounds_north: Option<f64>,
    pub bounds_east: Option<f64>,
    pub position: i32,
}

#[derive(Debug, sqlx::FromRow)]
pub struct RegionRecord {
    pub id: String,
    pub city_code: String,
    pub parent_id: Option<String>,
    pub level: String,
    pub slug: String,
    pub name_en: String,
    pub name_fr: String,
    pub position: i32,
    pub active: bool,
    pub centroid_lat: Option<f64>,
    pub centroid_lon: Option<f64>,
    pub aliases: Vec<String>,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct BoundsView {
    pub south: f64,
    pub west: f64,
    pub north: f64,
    pub east: f64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicCityView {
    pub code: String,
    pub name: String,
    pub name_en: String,
    pub name_fr: String,
    pub country_code: String,
    pub timezone: String,
    pub default_language: String,
    pub center_lat: Option<f64>,
    pub center_lon: Option<f64>,
    pub bounds: Option<BoundsView>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminCityView {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub country_code: String,
    pub timezone: String,
    pub default_language: String,
    pub active: bool,
    pub launched_at: Option<DateTime<Utc>>,
    pub center_lat: Option<f64>,
    pub center_lon: Option<f64>,
    pub bounds: Option<BoundsView>,
    pub position: i32,
    pub loaded: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PublicRegionView {
    pub id: String,
    pub city_code: String,
    pub parent_id: Option<String>,
    pub level: String,
    pub slug: String,
    pub name: String,
    pub name_en: String,
    pub name_fr: String,
    pub position: i32,
    pub centroid_lat: Option<f64>,
    pub centroid_lon: Option<f64>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminRegionView {
    pub id: String,
    pub city_code: String,
    pub parent_id: Option<String>,
    pub level: String,
    pub slug: String,
    pub name_en: String,
    pub name_fr: String,
    pub position: i32,
    pub active: bool,
    pub centroid_lat: Option<f64>,
    pub centroid_lon: Option<f64>,
    pub aliases: Vec<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateCityInput {
    pub code: String,
    pub country_code: String,
    pub name_en: String,
    pub name_fr: String,
    pub timezone: String,
    pub default_language: Option<String>,
    pub active: Option<bool>,
    pub center_lat: Option<f64>,
    pub center_lon: Option<f64>,
    pub bounds: Option<BoundsView>,
    pub position: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCityInput {
    pub name_en: Option<String>,
    pub name_fr: Option<String>,
    pub timezone: Option<String>,
    pub default_language: Option<String>,
    pub active: Option<bool>,
    pub center_lat: Option<f64>,
    pub center_lon: Option<f64>,
    pub bounds: Option<BoundsView>,
    pub position: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateRegionInput {
    pub city_code: String,
    pub parent_id: Option<String>,
    pub level: String,
    pub slug: String,
    pub name_en: String,
    pub name_fr: String,
    pub position: Option<i32>,
    pub active: Option<bool>,
    pub centroid_lat: Option<f64>,
    pub centroid_lon: Option<f64>,
    pub aliases: Option<Vec<String>>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateRegionInput {
    pub slug: Option<String>,
    pub name_en: Option<String>,
    pub name_fr: Option<String>,
    pub position: Option<i32>,
    pub active: Option<bool>,
    pub centroid_lat: Option<f64>,
    pub centroid_lon: Option<f64>,
    pub aliases: Option<Vec<String>>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct LanguageQuery {
    pub lang: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct PublicRegionQuery {
    pub city: Option<String>,
    pub parent: Option<String>,
    pub level: Option<String>,
    pub lang: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AdminCityQuery {
    pub q: Option<String>,
    pub active: Option<bool>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AdminRegionQuery {
    pub city: Option<String>,
    pub parent: Option<String>,
    pub level: Option<String>,
    pub q: Option<String>,
    pub active: Option<bool>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

impl CityRecord {
    pub fn bounds(&self) -> Option<BoundsView> {
        match (self.bounds_south, self.bounds_west, self.bounds_north, self.bounds_east) {
            (Some(south), Some(west), Some(north), Some(east)) => Some(BoundsView { south, west, north, east }),
            _ => None,
        }
    }

    pub fn admin_view(&self, loaded: bool) -> AdminCityView {
        AdminCityView {
            code: self.code.clone(),
            name_en: self.name_en.clone(),
            name_fr: self.name_fr.clone(),
            country_code: self.country_code.clone(),
            timezone: self.timezone.clone(),
            default_language: self.default_language.clone(),
            active: self.active,
            launched_at: self.launched_at,
            center_lat: self.center_lat,
            center_lon: self.center_lon,
            bounds: self.bounds(),
            position: self.position,
            loaded,
        }
    }
}

impl From<RegionRecord> for AdminRegionView {
    fn from(record: RegionRecord) -> Self {
        Self {
            id: record.id,
            city_code: record.city_code,
            parent_id: record.parent_id,
            level: record.level,
            slug: record.slug,
            name_en: record.name_en,
            name_fr: record.name_fr,
            position: record.position,
            active: record.active,
            centroid_lat: record.centroid_lat,
            centroid_lon: record.centroid_lon,
            aliases: record.aliases,
        }
    }
}
