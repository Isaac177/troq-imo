use std::fmt;
use std::hash::{Hash, Hasher};

use serde::{Deserialize, Deserializer, Serialize, Serializer};
use sqlx::PgPool;

use crate::city_registry::{self, Bounds, CityInfo, GOMA_INFO, KIN_INFO};
use crate::error::codes::CITY_UNSUPPORTED;
use crate::error::{Error, Result};

#[derive(Debug, Clone, Copy)]
pub struct City(&'static CityInfo);

impl PartialEq for City {
    fn eq(&self, other: &Self) -> bool {
        self.0.code == other.0.code
    }
}

impl Eq for City {}

impl Hash for City {
    fn hash<H: Hasher>(&self, state: &mut H) {
        self.0.code.hash(state);
    }
}

impl City {
    pub const GOMA: City = City(&GOMA_INFO);
    pub const KIN: City = City(&KIN_INFO);
    pub const ALL: [City; 2] = [City::KIN, City::GOMA];

    fn info(self) -> &'static CityInfo {
        city_registry::find(self.0.code).unwrap_or(self.0)
    }

    pub fn code(self) -> &'static str {
        self.0.code
    }

    pub fn name(self) -> &'static str {
        self.info().name
    }

    pub fn name_fr(self) -> &'static str {
        self.info().name_fr
    }

    pub fn name_in(self, language: &str) -> &'static str {
        if language.eq_ignore_ascii_case("fr") {
            self.name_fr()
        } else {
            self.name()
        }
    }

    pub fn timezone(self) -> &'static str {
        self.info().timezone
    }

    pub fn country_code(self) -> &'static str {
        self.info().country_code
    }

    pub fn default_language(self) -> &'static str {
        self.info().default_language
    }

    pub fn is_active(self) -> bool {
        self.info().active
    }

    pub fn center(self) -> Option<(f64, f64)> {
        self.info().center
    }

    pub fn bounds(self) -> Option<Bounds> {
        self.info().bounds
    }

    pub async fn load(pool: &PgPool) -> anyhow::Result<usize> {
        city_registry::load(pool).await
    }

    pub fn all() -> Vec<City> {
        city_registry::snapshot()
            .into_iter()
            .filter(|info| info.active)
            .map(City)
            .collect()
    }

    pub fn every() -> Vec<City> {
        city_registry::snapshot().into_iter().map(City).collect()
    }

    pub fn from_code(value: &str) -> Result<Self> {
        let code = value.trim().to_ascii_uppercase();
        city_registry::find(&code).map(City).ok_or_else(|| {
            Error::bad_request(CITY_UNSUPPORTED).with_params(serde_json::json!({ "city": code }))
        })
    }
}

impl fmt::Display for City {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(self.code())
    }
}

impl std::str::FromStr for City {
    type Err = Error;

    fn from_str(value: &str) -> Result<Self> {
        Self::from_code(value)
    }
}

impl Serialize for City {
    fn serialize<S: Serializer>(&self, serializer: S) -> std::result::Result<S::Ok, S::Error> {
        serializer.serialize_str(self.code())
    }
}

impl<'de> Deserialize<'de> for City {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> std::result::Result<Self, D::Error> {
        let value = String::deserialize(deserializer)?;
        City::from_code(&value).map_err(serde::de::Error::custom)
    }
}

pub fn ensure_resource_in_route_city(route: City, resource: City) -> Result<()> {
    if route == resource {
        Ok(())
    } else {
        Err(Error::city_mismatch(route.code(), resource.code()))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_city_codes_case_insensitively() {
        assert_eq!("goma".parse::<City>().unwrap(), City::GOMA);
        assert_eq!(" KIN ".parse::<City>().unwrap(), City::KIN);
    }

    #[test]
    fn rejects_unknown_city() {
        assert!("LUBUMBASHI".parse::<City>().is_err());
    }

    #[test]
    fn same_city_is_accepted() {
        assert!(ensure_resource_in_route_city(City::KIN, City::KIN).is_ok());
    }

    #[test]
    fn cross_city_resource_is_rejected() {
        assert!(ensure_resource_in_route_city(City::GOMA, City::KIN).is_err());
    }

    #[test]
    fn city_data_carries_name_and_timezone() {
        assert_eq!(City::GOMA.name(), "Goma");
        assert_eq!(City::KIN.timezone(), "Africa/Kinshasa");
    }

    #[test]
    fn serialises_as_the_code() {
        assert_eq!(serde_json::to_string(&City::GOMA).unwrap(), "\"GOMA\"");
        assert_eq!(serde_json::from_str::<City>("\"kin\"").unwrap(), City::KIN);
    }

    #[test]
    fn handles_compare_by_code() {
        let parsed = City::from_code("goma").unwrap();
        assert_eq!(parsed, City::GOMA);
        let mut set = std::collections::HashSet::new();
        set.insert(parsed);
        assert!(set.contains(&City::GOMA));
        assert!(!set.contains(&City::KIN));
    }

    #[test]
    fn names_follow_the_language() {
        assert_eq!(City::KIN.name_in("fr"), City::KIN.name_fr());
        assert_eq!(City::KIN.name_in("en"), City::KIN.name());
    }

    #[test]
    fn active_cities_include_the_built_in_pair_before_loading() {
        let codes: Vec<&str> = City::all().into_iter().map(City::code).collect();
        assert!(codes.contains(&"GOMA") && codes.contains(&"KIN"));
        assert!(City::GOMA.is_active());
    }
}
