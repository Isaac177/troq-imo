use std::sync::RwLock;

use anyhow::{anyhow, Result};
use sqlx::PgPool;

use crate::timezone::offset_for_timezone;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Bounds {
    pub south: f64,
    pub west: f64,
    pub north: f64,
    pub east: f64,
}

#[derive(Debug, PartialEq)]
pub struct CityInfo {
    pub code: &'static str,
    pub name: &'static str,
    pub name_fr: &'static str,
    pub timezone: &'static str,
    pub country_code: &'static str,
    pub default_language: &'static str,
    pub active: bool,
    pub center: Option<(f64, f64)>,
    pub bounds: Option<Bounds>,
}

pub(crate) const GOMA_INFO: CityInfo = CityInfo {
    code: "GOMA",
    name: "Goma",
    name_fr: "Goma",
    timezone: "Africa/Lubumbashi",
    country_code: "CD",
    default_language: "fr",
    active: true,
    center: None,
    bounds: None,
};

pub(crate) const KIN_INFO: CityInfo = CityInfo {
    code: "KIN",
    name: "Kinshasa",
    name_fr: "Kinshasa",
    timezone: "Africa/Kinshasa",
    country_code: "CD",
    default_language: "fr",
    active: true,
    center: None,
    bounds: None,
};

const BUILTIN: [&CityInfo; 2] = [&KIN_INFO, &GOMA_INFO];

static LOADED: RwLock<Vec<&'static CityInfo>> = RwLock::new(Vec::new());

#[derive(Debug, sqlx::FromRow)]
pub struct CityRow {
    pub code: String,
    pub country_code: String,
    pub name_en: String,
    pub name_fr: String,
    pub timezone: String,
    pub default_language: String,
    pub active: bool,
    pub center_lat: Option<f64>,
    pub center_lon: Option<f64>,
    pub bounds_south: Option<f64>,
    pub bounds_west: Option<f64>,
    pub bounds_north: Option<f64>,
    pub bounds_east: Option<f64>,
}

fn leak(value: String) -> &'static str {
    Box::leak(value.into_boxed_str())
}

impl CityRow {
    fn into_info(self) -> Result<&'static CityInfo> {
        let code = self.code.trim().to_ascii_uppercase();
        if code.is_empty() {
            return Err(anyhow!("a city row has an empty code"));
        }
        if offset_for_timezone(&self.timezone).is_none() {
            return Err(anyhow!("city {code} has an unsupported timezone {}", self.timezone));
        }
        let center = self.center_lat.zip(self.center_lon);
        let bounds = match (self.bounds_south, self.bounds_west, self.bounds_north, self.bounds_east) {
            (Some(south), Some(west), Some(north), Some(east)) => Some(Bounds { south, west, north, east }),
            _ => None,
        };
        Ok(Box::leak(Box::new(CityInfo {
            code: leak(code),
            name: leak(self.name_en),
            name_fr: leak(self.name_fr),
            timezone: leak(self.timezone),
            country_code: leak(self.country_code),
            default_language: leak(self.default_language),
            active: self.active,
            center,
            bounds,
        })))
    }
}

pub fn build(rows: Vec<CityRow>) -> Result<Vec<&'static CityInfo>> {
    let infos = rows.into_iter().map(CityRow::into_info).collect::<Result<Vec<_>>>()?;
    if !infos.iter().any(|info| info.active) {
        return Err(anyhow!("no active city in the cities table"));
    }
    Ok(infos)
}

pub fn install(infos: Vec<&'static CityInfo>) {
    let mut guard = LOADED.write().unwrap_or_else(|poisoned| poisoned.into_inner());
    *guard = infos;
}

pub fn snapshot() -> Vec<&'static CityInfo> {
    let guard = LOADED.read().unwrap_or_else(|poisoned| poisoned.into_inner());
    if guard.is_empty() {
        BUILTIN.to_vec()
    } else {
        guard.clone()
    }
}

pub fn find(code: &str) -> Option<&'static CityInfo> {
    snapshot().into_iter().find(|info| info.code == code)
}

pub async fn load(pool: &PgPool) -> Result<usize> {
    let rows = sqlx::query_as::<_, CityRow>(
        "SELECT code, country_code, name_en, name_fr, timezone, default_language, active,
                center_lat, center_lon, bounds_south, bounds_west, bounds_north, bounds_east
         FROM cities ORDER BY position, code",
    )
    .fetch_all(pool)
    .await
    .map_err(|error| anyhow!("cannot read the cities table, run the migrations: {error}"))?;
    let infos = build(rows)?;
    let count = infos.len();
    install(infos);
    Ok(count)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(code: &str, timezone: &str, active: bool) -> CityRow {
        CityRow {
            code: code.to_string(),
            country_code: "CD".to_string(),
            name_en: "Name".to_string(),
            name_fr: "Nom".to_string(),
            timezone: timezone.to_string(),
            default_language: "fr".to_string(),
            active,
            center_lat: Some(-1.6),
            center_lon: Some(29.2),
            bounds_south: Some(-1.7),
            bounds_west: Some(29.1),
            bounds_north: Some(-1.5),
            bounds_east: Some(29.3),
        }
    }

    #[test]
    fn builds_infos_from_rows_in_order() {
        let infos = build(vec![row("goma", "Africa/Lubumbashi", true), row("KIN", "Africa/Kinshasa", false)]).unwrap();
        assert_eq!(infos[0].code, "GOMA");
        assert_eq!(infos[0].name_fr, "Nom");
        assert_eq!(infos[0].center, Some((-1.6, 29.2)));
        assert!(infos[0].bounds.is_some());
        assert!(!infos[1].active);
    }

    #[test]
    fn rejects_an_unsupported_timezone() {
        assert!(build(vec![row("PAR", "Europe/Paris", true)]).is_err());
    }

    #[test]
    fn rejects_a_list_without_an_active_city() {
        assert!(build(vec![row("KIN", "Africa/Kinshasa", false)]).is_err());
    }

    #[test]
    fn incomplete_bounds_are_dropped() {
        let mut partial = row("KIN", "Africa/Kinshasa", true);
        partial.bounds_east = None;
        let infos = build(vec![partial]).unwrap();
        assert!(infos[0].bounds.is_none());
    }

    #[test]
    fn falls_back_to_the_built_in_cities_before_loading() {
        assert!(find("GOMA").is_some());
        assert!(find("KIN").is_some());
        assert!(find("PARIS").is_none());
    }
}
