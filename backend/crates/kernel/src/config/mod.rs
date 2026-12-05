mod env;

use std::net::SocketAddr;

use anyhow::{anyhow, Result};

use crate::city::City;
use crate::product::Product;
use crate::storage::StorageConfig;

pub use env::{optional, optional_positive, parsed_or, required};

#[derive(Clone)]
pub struct Config {
    pub production: bool,
    pub api_port: u16,
    pub jobs_enabled: bool,
    pub product: Product,
    pub database_url: String,
    pub redis_url: String,
    pub cors_allowed_origins: Vec<String>,
    pub cities: Vec<City>,
    pub default_city: City,
    pub jwt_secret: String,
    pub jwt_refresh_secret: String,
    pub otp_signing_key: String,
    pub guest_retention_days: Option<i64>,
    pub storage: StorageConfig,
}

impl Config {
    pub fn from_env() -> Result<Self> {
        let production = optional("APP_ENV").as_deref() == Some("production");
        if !production {
            dotenvy::dotenv().ok();
        }
        let cities = match optional("CITY_CODES") {
            Some(codes) => known_cities(&codes),
            None => City::all(),
        };
        let default_city = default_city_of(&cities);
        Ok(Self {
            production,
            api_port: parsed_or("API_PORT", 8080)?,
            jobs_enabled: parsed_or("JOBS_ENABLED", false)?,
            product: Product::from_env()?,
            database_url: required("DATABASE_URL")?,
            redis_url: required("REDIS_URL")?,
            cors_allowed_origins: cors_origins(),
            cities,
            default_city,
            jwt_secret: required("JWT_SECRET")?,
            jwt_refresh_secret: required("JWT_REFRESH_SECRET")?,
            otp_signing_key: required("OTP_SIGNING_KEY")?,
            guest_retention_days: optional_positive("GUEST_RETENTION_DAYS")?,
            storage: StorageConfig::from_env()?,
        })
    }

    pub fn bind_addr(&self) -> SocketAddr {
        SocketAddr::from(([0, 0, 0, 0], self.api_port))
    }

    pub fn serves(&self, city: City) -> bool {
        self.cities.contains(&city)
    }

    pub fn resolve_served_cities(&mut self) -> Result<()> {
        let cities: Vec<City> = match optional("CITY_CODES") {
            Some(codes) => parse_cities(&codes)?
                .into_iter()
                .filter(|city| city.is_active())
                .collect(),
            None => City::all(),
        };
        if cities.is_empty() {
            return Err(anyhow!("no active city is available to serve"));
        }
        self.default_city = default_city_of(&cities);
        self.cities = cities;
        Ok(())
    }
}

const FRONTEND_URL_KEYS: [&str; 3] = ["GUEST_BASE_URL", "OWNER_BASE_URL", "ADMIN_BASE_URL"];

fn cors_origins() -> Vec<String> {
    let explicit = optional("CORS_ALLOWED_ORIGINS");
    let sources: Vec<String> = match explicit {
        Some(list) => list.split(',').map(str::to_owned).collect(),
        None => FRONTEND_URL_KEYS.iter().filter_map(|key| optional(key)).collect(),
    };
    let mut origins: Vec<String> = Vec::new();
    for origin in sources.iter().map(|value| origin_of(value.trim())).filter(|value| !value.is_empty()) {
        if !origins.iter().any(|known| known == &origin) {
            origins.push(origin);
        }
    }
    origins
}

fn origin_of(url: &str) -> String {
    let start = url.find("://").map_or(0, |index| index + 3);
    let end = url[start..].find('/').map_or(url.len(), |index| start + index);
    url[..end].to_owned()
}

fn known_cities(codes: &str) -> Vec<City> {
    let mut cities: Vec<City> = Vec::new();
    for city in codes.split(',').filter_map(|code| City::from_code(code).ok()) {
        if !cities.contains(&city) {
            cities.push(city);
        }
    }
    if cities.is_empty() {
        cities.push(City::GOMA);
    }
    cities
}

fn default_city_of(cities: &[City]) -> City {
    cities
        .iter()
        .copied()
        .find(|city| *city == City::GOMA)
        .unwrap_or(cities[0])
}

pub fn parse_cities(codes: &str) -> Result<Vec<City>> {
    let mut cities = Vec::new();
    for code in codes.split(',').map(str::trim).filter(|code| !code.is_empty()) {
        let city = City::from_code(code).map_err(|_| anyhow!("unsupported city code {code}"))?;
        if !cities.contains(&city) {
            cities.push(city);
        }
    }
    if cities.is_empty() {
        return Err(anyhow!("CITY_CODES must list at least one city"));
    }
    Ok(cities)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_city_codes_and_drops_duplicates() {
        let cities = parse_cities("KIN, goma,KIN").unwrap();
        assert_eq!(cities, vec![City::KIN, City::GOMA]);
    }

    #[test]
    fn origins_drop_paths_and_trailing_slashes() {
        assert_eq!(origin_of("https://mungini.com/owner"), "https://mungini.com");
        assert_eq!(origin_of("https://mungini.com/"), "https://mungini.com");
        assert_eq!(origin_of("http://localhost:5174"), "http://localhost:5174");
    }

    #[test]
    fn known_cities_skip_codes_that_are_not_loaded_yet() {
        assert_eq!(known_cities("KIN,PARIS"), vec![City::KIN]);
        assert_eq!(known_cities("PARIS"), vec![City::GOMA]);
    }

    #[test]
    fn rejects_empty_or_unknown_city_lists() {
        assert!(parse_cities("").is_err());
        assert!(parse_cities("PARIS").is_err());
    }
}
