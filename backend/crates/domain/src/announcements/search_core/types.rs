use std::hash::{Hash, Hasher};
use std::sync::Arc;

use chrono::{DateTime, Utc};
use kernel::paging::{Page, PageRequest};
use serde::Serialize;
use serde_json::Value;
use utoipa::ToSchema;

use super::terms::Terms;
use crate::catalog::EffectiveSchema;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum SortKey {
    Relevance,
    Newest,
    PriceAsc,
    PriceDesc,
    Distance,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct GeoFilter {
    pub lat: f64,
    pub lon: f64,
    pub radius_km: Option<f64>,
}

#[derive(Debug, Clone, PartialEq)]
pub enum AttributeCondition {
    AnyOf(Vec<String>),
    AllOf(Vec<String>),
    NumberIn(Vec<String>),
    Bool(bool),
    Range { min: Option<String>, max: Option<String> },
}

#[derive(Debug, Clone, PartialEq)]
pub struct AttributeFilter {
    pub key: String,
    pub condition: AttributeCondition,
}

#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct CategoryScope {
    pub id: String,
    pub path: String,
}

#[derive(Debug, Clone)]
pub struct SearchQuery {
    pub city: String,
    pub lang: String,
    pub category: Option<CategoryScope>,
    pub schema: Option<Arc<EffectiveSchema>>,
    pub listing_types: Vec<String>,
    pub regions: Vec<String>,
    pub seller: Option<String>,
    pub price_min: Option<i64>,
    pub price_max: Option<i64>,
    pub usd: bool,
    pub money_keys: Vec<String>,
    pub posted_within: Option<u32>,
    pub badges: Vec<String>,
    pub terms: Option<Terms>,
    pub attributes: Vec<AttributeFilter>,
    pub geo: Option<GeoFilter>,
    pub sort: SortKey,
    pub page: PageRequest,
}

impl SearchQuery {
    pub fn price_column(&self) -> &'static str {
        if self.usd { "ls.price_usd" } else { "ls.price_cdf" }
    }

    pub fn signature(&self) -> u64 {
        let mut hasher = std::collections::hash_map::DefaultHasher::new();
        self.lang.hash(&mut hasher);
        self.listing_types.hash(&mut hasher);
        self.regions.hash(&mut hasher);
        self.seller.hash(&mut hasher);
        self.price_min.hash(&mut hasher);
        self.price_max.hash(&mut hasher);
        self.usd.hash(&mut hasher);
        self.posted_within.hash(&mut hasher);
        self.badges.hash(&mut hasher);
        self.terms.hash(&mut hasher);
        format!("{:?}", self.attributes).hash(&mut hasher);
        self.geo.map(|geo| (geo.lat.to_bits(), geo.lon.to_bits(), geo.radius_km.map(f64::to_bits))).hash(&mut hasher);
        hasher.finish()
    }

    pub fn category_id(&self) -> &str {
        self.category.as_ref().map(|scope| scope.id.as_str()).unwrap_or("")
    }

    pub fn attribute(&self, key: &str) -> Option<&AttributeFilter> {
        self.attributes.iter().find(|filter| filter.key == key)
    }
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PriceView {
    pub model: String,
    pub cdf: Option<i64>,
    pub max_cdf: Option<i64>,
    pub usd: Option<f64>,
    pub max_usd: Option<f64>,
    pub period: String,
    pub unit: Option<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CardAttribute {
    pub key: String,
    pub label: String,
    pub value_type: String,
    pub unit: Option<String>,
    #[schema(value_type = Object)]
    pub value: Value,
    pub display: Option<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ListingCard {
    pub id: String,
    pub record_number: i64,
    pub title: String,
    pub price: PriceView,
    pub category_id: Option<String>,
    pub category_path: Option<String>,
    pub listing_type: Option<String>,
    pub city_code: String,
    pub region_id: Option<String>,
    pub region_name: Option<String>,
    pub cover_url: Option<String>,
    pub card_attributes: Vec<CardAttribute>,
    pub published_at: Option<DateTime<Utc>>,
    pub seller_badge: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub distance_km: Option<f64>,
}

pub type SearchPage = Page<ListingCard>;

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetOption {
    pub code: String,
    pub label: String,
    pub count: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetBucket {
    pub from: f64,
    pub to: f64,
    pub count: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetFilter {
    pub key: String,
    pub widget: String,
    pub label: String,
    pub options: Vec<FacetOption>,
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub step: Option<f64>,
    pub unit: Option<String>,
    pub value_type: String,
    pub buckets: Vec<FacetBucket>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FacetResponse {
    pub filters: Vec<FacetFilter>,
}

#[derive(Debug, Clone)]
pub struct SuggestQuery {
    pub city: String,
    pub lang: String,
    pub terms: Terms,
    pub category: Option<CategoryScope>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategorySuggestion {
    pub id: String,
    pub path: String,
    pub label: String,
    pub listing_count: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TermSuggestion {
    pub term: String,
    pub count: i64,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RegionSuggestion {
    pub id: String,
    pub label: String,
}

#[derive(Debug, Clone, Default, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SuggestResponse {
    pub categories: Vec<CategorySuggestion>,
    pub terms: Vec<TermSuggestion>,
    pub regions: Vec<RegionSuggestion>,
}
