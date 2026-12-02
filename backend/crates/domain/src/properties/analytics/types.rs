use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AnalyticsQuery {
    pub days: Option<u32>,
    pub offer_id: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct OwnerAnalyticsQuery {
    pub days: Option<u32>,
    pub property_id: Option<String>,
    pub offer_id: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct PlatformAnalyticsQuery {
    pub days: Option<u32>,
    pub owner_id: Option<String>,
    pub property_id: Option<String>,
    pub offer_id: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct OfferAnalyticsQuery {
    pub days: Option<u32>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct SessionTotals {
    pub impressions: i64,
    pub views: i64,
    pub clicked: i64,
    pub visitors: i64,
    pub engaged: i64,
    pub bounced: i64,
    pub avg_dwell_seconds: f64,
    pub avg_depth: f64,
    pub avg_photos: f64,
    pub shares: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsTotals {
    pub impressions: i64,
    pub views: i64,
    pub clicked: i64,
    pub visitors: i64,
    pub returning_visitors: i64,
    pub engaged: i64,
    pub bounced: i64,
    pub avg_dwell_seconds: f64,
    pub avg_scroll_depth: f64,
    pub avg_photos_seen: f64,
    pub shares: i64,
    pub contacts: i64,
    pub inquiries: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsDay {
    pub day: String,
    pub impressions: i64,
    pub views: i64,
    pub contacts: i64,
    pub inquiries: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsBucket {
    pub key: String,
    pub count: i64,
}

#[derive(Debug, sqlx::FromRow)]
pub struct PostRow {
    #[sqlx(rename = "listing_id")]
    pub offer_id: String,
    pub title_en: String,
    pub title_fr: String,
    pub offer_kind: String,
    pub status: String,
    pub impressions: i64,
    pub views: i64,
    pub visitors: i64,
    pub avg_dwell_seconds: f64,
    pub contacts: i64,
    pub inquiries: i64,
}

#[derive(Debug, sqlx::FromRow)]
pub struct OwnerRow {
    pub owner_id: String,
    pub display_name: String,
    pub posts: i64,
    pub impressions: i64,
    pub views: i64,
    pub contacts: i64,
    pub inquiries: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsOwner {
    pub owner_id: String,
    pub display_name: String,
    pub posts: i64,
    pub impressions: i64,
    pub views: i64,
    pub contacts: i64,
    pub inquiries: i64,
}

#[derive(Debug, sqlx::FromRow)]
pub struct PropertyRow {
    pub property_id: Option<String>,
    pub name_en: String,
    pub name_fr: String,
    pub posts: i64,
    pub impressions: i64,
    pub views: i64,
    pub contacts: i64,
    pub inquiries: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsProperty {
    pub property_id: Option<String>,
    pub name_en: String,
    pub name_fr: String,
    pub posts: i64,
    pub impressions: i64,
    pub views: i64,
    pub contacts: i64,
    pub inquiries: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsPost {
    pub offer_id: String,
    pub title_en: String,
    pub title_fr: String,
    pub offer_kind: String,
    pub status: String,
    pub impressions: i64,
    pub views: i64,
    pub visitors: i64,
    pub avg_dwell_seconds: f64,
    pub contacts: i64,
    pub inquiries: i64,
}

#[derive(Debug, sqlx::FromRow)]
pub struct LiveFacts {
    pub live_count: i64,
    pub min_photos: i64,
    pub days_left: f64,
    pub min_description: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsTip {
    pub code: String,
    pub tone: String,
    pub value: f64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsView {
    pub days: u32,
    pub timezone: String,
    pub from: String,
    pub to: String,
    pub owner_id: Option<String>,
    pub property_id: Option<String>,
    pub offer_id: Option<String>,
    pub owners: Vec<AnalyticsOwner>,
    pub properties: Vec<AnalyticsProperty>,
    pub posts: Vec<AnalyticsPost>,
    pub current: AnalyticsTotals,
    pub previous: AnalyticsTotals,
    pub series: Vec<AnalyticsDay>,
    pub sources: Vec<AnalyticsBucket>,
    pub devices: Vec<AnalyticsBucket>,
    pub hours: Vec<AnalyticsBucket>,
    pub weekdays: Vec<AnalyticsBucket>,
    pub tips: Vec<AnalyticsTip>,
}
