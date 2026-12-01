use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::PgPool;

use super::super::messages::{OFFER_INVALID_FIELD, OFFER_PROPERTY_TYPE_UNKNOWN};
use super::super::query_public::property_type_active;
use super::super::search::SearchTerms;
use super::super::types::PublicOfferQuery;
use super::super::validators::{self, measure, price, Sort};
use super::dimension::Dim;

const MAX_VALUES: usize = 20;
const MAX_VALUE_LEN: usize = 64;
const MAX_COUNT: i16 = 20;
const MAX_POSTED_DAYS: i16 = 365;

const FURNISHED: [&str; 3] = ["UNFURNISHED", "SEMI_FURNISHED", "FURNISHED"];
const CONDITIONS: [&str; 3] = ["NEW", "GOOD", "TO_RENOVATE"];
const WATER: [&str; 5] = ["NONE", "PUBLIC", "BOREHOLE", "TANKER", "RIVER"];
const ELECTRICITY: [&str; 5] = ["NONE", "GRID", "GENERATOR", "SOLAR", "MIXED"];
const ROADS: [&str; 4] = ["PAVED", "EARTH", "TRACK", "MAIN_ROAD"];
const PETS: [&str; 3] = ["NOT_ALLOWED", "ALLOWED", "ON_REQUEST"];
const SMOKING: [&str; 2] = ["NOT_ALLOWED", "ALLOWED"];

#[derive(Debug, Clone)]
pub struct FilterSet {
    pub seller: Option<String>,
    pub offer_kind: Vec<String>,
    pub property_type: Vec<String>,
    pub furnished: Vec<String>,
    pub condition: Vec<String>,
    pub water: Vec<String>,
    pub electricity: Vec<String>,
    pub road_access: Vec<String>,
    pub document_type: Vec<String>,
    pub pets: Vec<String>,
    pub smoking: Vec<String>,
    pub neighborhood: Vec<String>,
    pub amenities: Vec<String>,
    pub bedrooms_min: Option<i16>,
    pub bathrooms_min: Option<i16>,
    pub rooms_min: Option<i16>,
    pub parking_min: Option<i16>,
    pub min_price: Option<i64>,
    pub max_price: Option<i64>,
    pub area_min: Option<f64>,
    pub area_max: Option<f64>,
    pub plot_area_min: Option<f64>,
    pub plot_area_max: Option<f64>,
    pub guard: bool,
    pub fence: bool,
    pub camera: bool,
    pub fenced_plot: bool,
    pub verified_owner: bool,
    pub posted_within: Option<i16>,
    pub search: Option<SearchTerms>,
    pub sort: Sort,
}

fn invalid(field: &str, reason: &str) -> Error {
    Error::bad_request(OFFER_INVALID_FIELD).with_params(json!({ "field": field, "reason": reason }))
}

fn values(field: &str, raw: Option<&str>, allowed: Option<&[&str]>) -> Result<Vec<String>> {
    let mut out: Vec<String> = Vec::new();
    for part in raw.unwrap_or("").split(',') {
        let value = part.trim();
        if value.is_empty() {
            continue;
        }
        if value.chars().count() > MAX_VALUE_LEN {
            return Err(invalid(field, "too_long"));
        }
        if let Some(list) = allowed {
            if !list.contains(&value) {
                return Err(invalid(field, "unknown_value"));
            }
        }
        if !out.iter().any(|existing| existing == value) {
            out.push(value.to_string());
        }
    }
    if out.len() > MAX_VALUES {
        return Err(invalid(field, "too_many"));
    }
    Ok(out)
}

fn bounded(field: &str, value: Option<i16>, max: i16) -> Result<Option<i16>> {
    match value {
        None => Ok(None),
        Some(number) if (0..=max).contains(&number) => Ok(Some(number)),
        Some(_) => Err(invalid(field, "invalid")),
    }
}

fn sort_for(raw: Option<&str>, searching: bool) -> Result<Sort> {
    match (validators::clean_search(raw), searching) {
        (None, true) => Ok(Sort::Relevance),
        (Some("relevance"), false) => Ok(Sort::Newest),
        (requested, _) => validators::sort(requested),
    }
}

fn amount(raw: Option<&str>) -> Result<Option<i64>> {
    validators::clean_search(raw).map(price).transpose()
}

impl FilterSet {
    pub async fn parse(pool: &PgPool, query: &PublicOfferQuery) -> Result<Self> {
        let mut offer_kind = Vec::new();
        for value in values("offerKind", query.offer_kind.as_deref(), None)? {
            offer_kind.push(validators::kind(&value)?.to_string());
        }
        let property_type = values("propertyType", query.property_type.as_deref(), None)?;
        for code in &property_type {
            if !property_type_active(pool, code).await? {
                return Err(Error::bad_request(OFFER_PROPERTY_TYPE_UNKNOWN)
                    .with_params(json!({ "propertyType": code })));
            }
        }
        let min_price = amount(query.min_price.as_deref())?;
        let max_price = amount(query.max_price.as_deref())?;
        if let (Some(min), Some(max)) = (min_price, max_price) {
            if min > max {
                return Err(Error::bad_request(super::super::messages::OFFER_INVALID_PRICE)
                    .with_params(json!({ "reason": "min_above_max" })));
            }
        }
        let area_min = measure("areaMin", query.area_min)?;
        let area_max = measure("areaMax", query.area_max)?;
        let plot_area_min = measure("plotAreaMin", query.plot_area_min)?;
        let plot_area_max = measure("plotAreaMax", query.plot_area_max)?;
        if matches!((area_min, area_max), (Some(min), Some(max)) if min > max) {
            return Err(invalid("areaMin", "min_above_max"));
        }
        if matches!((plot_area_min, plot_area_max), (Some(min), Some(max)) if min > max) {
            return Err(invalid("plotAreaMin", "min_above_max"));
        }
        let search = SearchTerms::parse(query.q.as_deref());
        Ok(Self {
            seller: values("seller", query.seller.as_deref(), None)?.into_iter().next(),
            offer_kind,
            property_type,
            furnished: values("furnished", query.furnished.as_deref(), Some(&FURNISHED[..]))?,
            condition: values("condition", query.condition.as_deref(), Some(&CONDITIONS[..]))?,
            water: values("water", query.water.as_deref(), Some(&WATER[..]))?,
            electricity: values("electricity", query.electricity.as_deref(), Some(&ELECTRICITY[..]))?,
            road_access: values("roadAccess", query.road_access.as_deref(), Some(&ROADS[..]))?,
            document_type: values("documentType", query.document_type.as_deref(), None)?,
            pets: values("pets", query.pets.as_deref(), Some(&PETS[..]))?,
            smoking: values("smoking", query.smoking.as_deref(), Some(&SMOKING[..]))?,
            neighborhood: values("neighborhood", query.neighborhood.as_deref(), None)?,
            amenities: values("amenities", query.amenities.as_deref(), None)?,
            bedrooms_min: bounded("bedroomsMin", query.bedrooms_min, MAX_COUNT)?,
            bathrooms_min: bounded("bathroomsMin", query.bathrooms_min, MAX_COUNT)?,
            rooms_min: bounded("roomsMin", query.rooms_min, MAX_COUNT)?,
            parking_min: bounded("parkingMin", query.parking_min, MAX_COUNT)?,
            min_price,
            max_price,
            area_min,
            area_max,
            plot_area_min,
            plot_area_max,
            guard: query.guard == Some(true),
            fence: query.fence == Some(true),
            camera: query.camera == Some(true),
            fenced_plot: query.fenced_plot == Some(true),
            verified_owner: query.verified_owner == Some(true),
            posted_within: bounded("postedWithin", query.posted_within, MAX_POSTED_DAYS)?,
            sort: sort_for(query.sort.as_deref(), search.is_some())?,
            search,
        })
    }

    pub fn selected(&self, dim: Dim) -> &[String] {
        match dim {
            Dim::OfferKind => &self.offer_kind,
            Dim::PropertyType => &self.property_type,
            Dim::Furnished => &self.furnished,
            Dim::Condition => &self.condition,
            Dim::Water => &self.water,
            Dim::Electricity => &self.electricity,
            Dim::RoadAccess => &self.road_access,
            Dim::DocumentType => &self.document_type,
            Dim::Pets => &self.pets,
            Dim::Smoking => &self.smoking,
            Dim::Neighborhood => &self.neighborhood,
            Dim::Amenities => &self.amenities,
            _ => &[],
        }
    }

    pub fn threshold(&self, dim: Dim) -> Option<i16> {
        match dim {
            Dim::Bedrooms => self.bedrooms_min,
            Dim::Bathrooms => self.bathrooms_min,
            Dim::Rooms => self.rooms_min,
            Dim::Parking => self.parking_min,
            Dim::PostedWithin => self.posted_within,
            _ => None,
        }
    }

    pub fn flag(&self, dim: Dim) -> bool {
        match dim {
            Dim::Guard => self.guard,
            Dim::Fence => self.fence,
            Dim::Camera => self.camera,
            Dim::FencedPlot => self.fenced_plot,
            Dim::VerifiedOwner => self.verified_owner,
            _ => false,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn values_split_trim_and_deduplicate() {
        let parsed = values("furnished", Some(" FURNISHED, SEMI_FURNISHED ,FURNISHED,,"), Some(&FURNISHED[..])).unwrap();
        assert_eq!(parsed, vec!["FURNISHED".to_string(), "SEMI_FURNISHED".to_string()]);
    }

    #[test]
    fn values_reject_unknown_members() {
        assert!(values("water", Some("PUBLIC,LAVA"), Some(&WATER[..])).is_err());
    }

    #[test]
    fn values_reject_oversized_lists_and_items() {
        let many = (0..=MAX_VALUES).map(|index| format!("n{index}")).collect::<Vec<_>>().join(",");
        assert!(values("neighborhood", Some(&many), None).is_err());
        assert!(values("neighborhood", Some(&"x".repeat(MAX_VALUE_LEN + 1)), None).is_err());
    }

    #[test]
    fn values_of_nothing_are_empty() {
        assert!(values("pets", None, Some(&PETS[..])).unwrap().is_empty());
        assert!(values("pets", Some(" , "), Some(&PETS[..])).unwrap().is_empty());
    }

    #[test]
    fn counts_are_bounded() {
        assert_eq!(bounded("bedroomsMin", Some(3), MAX_COUNT).unwrap(), Some(3));
        assert!(bounded("bedroomsMin", Some(-1), MAX_COUNT).is_err());
        assert!(bounded("bedroomsMin", Some(MAX_COUNT + 1), MAX_COUNT).is_err());
        assert_eq!(bounded("bedroomsMin", None, MAX_COUNT).unwrap(), None);
    }
}
