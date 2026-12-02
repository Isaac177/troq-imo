use std::collections::{HashMap, HashSet};

use kernel::error::{Error, Result};
use serde::Deserialize;
use serde_json::{json, Value};

use crate::catalog::messages::{CATEGORY_INACTIVE_IN_CITY, CATEGORY_NOT_LEAF};
use crate::catalog::vocab::{Filterable, Required, ValueType};

#[derive(Debug, Clone, Default, Deserialize)]
pub struct Label {
    pub label: String,
    pub help: Option<String>,
}

#[derive(Debug, Clone)]
pub struct AttributeSpec {
    pub key: String,
    pub group_key: String,
    pub value_type: ValueType,
    pub unit: Option<String>,
    pub labels: HashMap<String, Label>,
    pub required: Required,
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub step: Option<f64>,
    pub max_length: Option<i32>,
    pub pattern: Option<String>,
    pub option_set: Option<String>,
    pub depends_on_key: Option<String>,
    pub filterable: Filterable,
    pub searchable_weight: i16,
    pub sortable: bool,
    pub sensitive: bool,
    pub fact: bool,
    pub show_on_card: bool,
    pub card_position: Option<i16>,
    pub show_on_detail: bool,
    pub position: i32,
    pub filter_position: Option<i32>,
    pub ai_hint: Option<String>,
    pub version: i32,
}

#[derive(Debug, Clone)]
pub struct GroupSpec {
    pub key: String,
    pub position: i32,
    pub labels: HashMap<String, String>,
}

#[derive(Debug, Clone)]
pub struct OptionSpec {
    pub code: String,
    pub parent_code: Option<String>,
    pub position: i32,
    pub meta: Value,
    pub labels: HashMap<String, String>,
}

#[derive(Debug, Clone, Default)]
pub struct OptionIndex {
    sets: HashMap<String, HashMap<String, Option<String>>>,
}

impl OptionIndex {
    pub fn insert(&mut self, set_key: &str, code: &str, parent_code: Option<&str>) {
        self.sets
            .entry(set_key.to_string())
            .or_default()
            .insert(code.to_string(), parent_code.map(str::to_string));
    }

    pub fn ensure_set(&mut self, set_key: &str) {
        self.sets.entry(set_key.to_string()).or_default();
    }

    pub fn contains_set(&self, set_key: &str) -> bool {
        self.sets.contains_key(set_key)
    }

    pub fn contains(&self, set_key: &str, code: &str) -> bool {
        self.sets.get(set_key).is_some_and(|codes| codes.contains_key(code))
    }

    pub fn parent_of(&self, set_key: &str, code: &str) -> Option<&str> {
        self.sets.get(set_key)?.get(code)?.as_deref()
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct CategoryRules {
    pub listing_types: Vec<String>,
    pub price_models: Vec<String>,
    pub price_periods: Vec<String>,
    pub expiry_days: i32,
    pub photos_min: i32,
    pub photos_max: i32,
    pub moderation_level: String,
    pub contact_mode: String,
    pub seller_types: Vec<String>,
    pub allows_wanted: bool,
    pub vertical_modules: Vec<String>,
}

#[derive(Debug, Clone)]
pub struct Crumb {
    pub id: String,
    pub slug: String,
    pub names: HashMap<String, String>,
}

#[derive(Debug, Clone)]
pub struct CategoryInfo {
    pub id: String,
    pub slug: String,
    pub path: String,
    pub level: i16,
    pub icon: String,
    pub names: HashMap<String, String>,
    pub breadcrumb: Vec<Crumb>,
    pub ancestor_ids: Vec<String>,
    pub is_leaf: bool,
    pub active: bool,
    pub cities: Vec<String>,
}

#[derive(Debug, Clone)]
pub struct EffectiveSchema {
    pub category: CategoryInfo,
    pub rules: CategoryRules,
    pub groups: Vec<GroupSpec>,
    pub attributes: Vec<AttributeSpec>,
    pub option_sets: HashMap<String, Vec<OptionSpec>>,
    pub option_index: OptionIndex,
    pub revision: i64,
}

impl EffectiveSchema {
    pub fn attribute(&self, key: &str) -> Option<&AttributeSpec> {
        self.attributes.iter().find(|spec| spec.key == key)
    }

    pub fn ensure_leaf(&self) -> Result<()> {
        if self.category.is_leaf {
            Ok(())
        } else {
            Err(Error::bad_request(CATEGORY_NOT_LEAF).with_params(json!({ "categoryId": self.category.id })))
        }
    }

    pub fn is_available_in(&self, city_code: &str) -> bool {
        self.category.active && self.category.cities.iter().any(|city| city == city_code)
    }

    pub fn ensure_available_in(&self, city_code: &str) -> Result<()> {
        if self.is_available_in(city_code) {
            Ok(())
        } else {
            Err(Error::bad_request(CATEGORY_INACTIVE_IN_CITY)
                .with_params(json!({ "categoryId": self.category.id, "city": city_code })))
        }
    }

    pub fn fact_keys(&self) -> HashSet<&str> {
        self.attributes.iter().filter(|spec| spec.fact).map(|spec| spec.key.as_str()).collect()
    }

    pub fn category_path_ids(&self) -> Vec<&str> {
        self.category.ancestor_ids.iter().map(String::as_str).collect()
    }
}
