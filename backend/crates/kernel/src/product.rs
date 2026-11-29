use std::fmt;
use std::str::FromStr;

use anyhow::{anyhow, Result};

use crate::config::optional;

const DEFAULT_KINDS: &str = "sale,rent_long";

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum OfferKind {
    Sale,
    RentLong,
    RentNightly,
}

impl OfferKind {
    pub const ALL: [OfferKind; 3] = [OfferKind::Sale, OfferKind::RentLong, OfferKind::RentNightly];

    pub fn as_str(self) -> &'static str {
        match self {
            OfferKind::Sale => "sale",
            OfferKind::RentLong => "rent_long",
            OfferKind::RentNightly => "rent_nightly",
        }
    }
}

impl FromStr for OfferKind {
    type Err = String;

    fn from_str(value: &str) -> std::result::Result<Self, Self::Err> {
        match value.trim().to_ascii_lowercase().as_str() {
            "sale" => Ok(Self::Sale),
            "rent_long" => Ok(Self::RentLong),
            "rent_nightly" => Ok(Self::RentNightly),
            other => Err(format!("unsupported offer kind {other}")),
        }
    }
}

impl fmt::Display for OfferKind {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(self.as_str())
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Product {
    kinds: Vec<OfferKind>,
}

impl Product {
    pub fn from_env() -> Result<Self> {
        Self::from_list(optional("OFFER_KINDS").as_deref())
    }

    pub fn from_list(value: Option<&str>) -> Result<Self> {
        match value.map(str::trim).filter(|text| !text.is_empty()) {
            Some(text) => Self::parse(text),
            None => Self::parse(DEFAULT_KINDS),
        }
    }

    pub fn parse(value: &str) -> Result<Self> {
        let mut kinds = Vec::new();
        for code in value.split(',').map(str::trim).filter(|code| !code.is_empty()) {
            let kind = code.parse::<OfferKind>().map_err(|error| anyhow!(error))?;
            if !kinds.contains(&kind) {
                kinds.push(kind);
            }
        }
        if kinds.is_empty() {
            return Err(anyhow!("OFFER_KINDS must list at least one offer kind"));
        }
        Ok(Self { kinds })
    }

    pub fn kinds(&self) -> &[OfferKind] {
        &self.kinds
    }

    pub fn codes(&self) -> Vec<&'static str> {
        self.kinds.iter().map(|kind| kind.as_str()).collect()
    }

    pub fn enabled(&self, kind: OfferKind) -> bool {
        self.kinds.contains(&kind)
    }

    pub fn nightly(&self) -> bool {
        self.enabled(OfferKind::RentNightly)
    }

    pub fn stay_enabled(&self) -> bool {
        self.nightly()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_kinds_and_drops_duplicates() {
        let product = Product::parse("sale, rent_long,SALE").unwrap();
        assert_eq!(product.kinds(), &[OfferKind::Sale, OfferKind::RentLong]);
        assert!(product.enabled(OfferKind::Sale));
        assert!(!product.nightly());
    }

    #[test]
    fn defaults_to_sale_and_long_rental_without_stays() {
        let product = Product::from_list(None).unwrap();
        assert_eq!(product.codes(), vec!["sale", "rent_long"]);
        assert!(!product.stay_enabled());
        assert_eq!(Product::from_list(Some("  ")).unwrap(), product);
    }

    #[test]
    fn rejects_unknown_and_empty_kind_lists() {
        assert!(Product::parse("sale,rent_forever").is_err());
        assert!(Product::parse(" , ").is_err());
    }

    #[test]
    fn nightly_switches_stay_modules_on() {
        let product = Product::parse("sale,rent_long,rent_nightly").unwrap();
        assert!(product.nightly());
        assert!(product.stay_enabled());
        assert_eq!(product.codes(), vec!["sale", "rent_long", "rent_nightly"]);
    }
}
