use kernel::error::{Error, Result};
use sqlx::FromRow;

use super::types_definition::{AdminDefinitionItem, CreateDefinitionInput, UpdateDefinitionInput};
use super::validators_definition::invalid;
use crate::catalog::messages::ATTRIBUTE_TYPE_IMMUTABLE;

pub const COLUMNS: &str = "ad.id, ad.key, ad.group_key, ad.value_type, ad.unit, os.key AS option_set_key, \
    ad.depends_on_key, ad.min_value, ad.max_value, ad.step_value, ad.max_length, ad.pattern, ad.filterable, \
    ad.searchable_weight, ad.sortable, ad.sensitive, ad.fact, ad.ai_hint, ad.position, ad.status, ad.version";

#[derive(Debug, Clone, FromRow)]
pub struct DefinitionRecord {
    pub id: String,
    pub key: String,
    pub group_key: String,
    pub value_type: String,
    pub unit: Option<String>,
    pub option_set_key: Option<String>,
    pub depends_on_key: Option<String>,
    pub min_value: Option<f64>,
    pub max_value: Option<f64>,
    pub step_value: Option<f64>,
    pub max_length: Option<i32>,
    pub pattern: Option<String>,
    pub filterable: String,
    pub searchable_weight: i16,
    pub sortable: bool,
    pub sensitive: bool,
    pub fact: bool,
    pub ai_hint: Option<String>,
    pub position: i32,
    pub status: String,
    pub version: i32,
}

impl DefinitionRecord {
    pub fn from_create(id: String, input: &CreateDefinitionInput) -> Self {
        Self {
            id,
            key: input.key.trim().to_string(),
            group_key: input.group_key.clone(),
            value_type: input.value_type.clone(),
            unit: input.unit.clone(),
            option_set_key: input.option_set_key.clone(),
            depends_on_key: input.depends_on_key.clone(),
            min_value: input.min,
            max_value: input.max,
            step_value: input.step,
            max_length: input.max_length,
            pattern: input.pattern.clone(),
            filterable: input.filterable.clone().unwrap_or_else(|| "NONE".to_string()),
            searchable_weight: input.searchable_weight.unwrap_or(0),
            sortable: input.sortable.unwrap_or(false),
            sensitive: input.sensitive.unwrap_or(false),
            fact: input.fact.unwrap_or(false),
            ai_hint: input.ai_hint.clone(),
            position: input.position.unwrap_or(0),
            status: "ACTIVE".to_string(),
            version: 1,
        }
    }

    pub fn apply(&mut self, input: &UpdateDefinitionInput) -> Result<()> {
        let key_changed = input.key.as_deref().is_some_and(|key| key != self.key);
        let type_changed = input.value_type.as_deref().is_some_and(|value_type| value_type != self.value_type);
        if key_changed || type_changed {
            return Err(Error::bad_request(ATTRIBUTE_TYPE_IMMUTABLE));
        }
        for name in input.clear.iter().flatten() {
            match name.as_str() {
                "unit" => self.unit = None,
                "dependsOnKey" => self.depends_on_key = None,
                "min" => self.min_value = None,
                "max" => self.max_value = None,
                "step" => self.step_value = None,
                "maxLength" => self.max_length = None,
                "pattern" => self.pattern = None,
                "aiHint" => self.ai_hint = None,
                _ => return Err(invalid("clear")),
            }
        }
        if let Some(value) = &input.group_key {
            self.group_key.clone_from(value);
        }
        if input.unit.is_some() {
            self.unit.clone_from(&input.unit);
        }
        if input.option_set_key.is_some() {
            self.option_set_key.clone_from(&input.option_set_key);
        }
        if input.depends_on_key.is_some() {
            self.depends_on_key.clone_from(&input.depends_on_key);
        }
        if input.min.is_some() {
            self.min_value = input.min;
        }
        if input.max.is_some() {
            self.max_value = input.max;
        }
        if input.step.is_some() {
            self.step_value = input.step;
        }
        if input.max_length.is_some() {
            self.max_length = input.max_length;
        }
        if input.pattern.is_some() {
            self.pattern.clone_from(&input.pattern);
        }
        if let Some(value) = &input.filterable {
            self.filterable.clone_from(value);
        }
        if let Some(value) = input.searchable_weight {
            self.searchable_weight = value;
        }
        if let Some(value) = input.sortable {
            self.sortable = value;
        }
        if let Some(value) = input.sensitive {
            self.sensitive = value;
        }
        if let Some(value) = input.fact {
            self.fact = value;
        }
        if input.ai_hint.is_some() {
            self.ai_hint.clone_from(&input.ai_hint);
        }
        if let Some(value) = input.position {
            self.position = value;
        }
        if let Some(value) = &input.status {
            self.status.clone_from(value);
        }
        Ok(())
    }

    pub fn into_item(self, label: String) -> AdminDefinitionItem {
        AdminDefinitionItem {
            id: self.id,
            key: self.key,
            group_key: self.group_key,
            value_type: self.value_type,
            unit: self.unit,
            option_set_key: self.option_set_key,
            depends_on_key: self.depends_on_key,
            min: self.min_value,
            max: self.max_value,
            step: self.step_value,
            max_length: self.max_length,
            pattern: self.pattern,
            filterable: self.filterable,
            searchable_weight: self.searchable_weight,
            sortable: self.sortable,
            sensitive: self.sensitive,
            fact: self.fact,
            ai_hint: self.ai_hint,
            position: self.position,
            status: self.status,
            version: self.version,
            label,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn record() -> DefinitionRecord {
        DefinitionRecord {
            id: "attr-a".into(),
            key: "area".into(),
            group_key: "core".into(),
            value_type: "DECIMAL".into(),
            unit: Some("m2".into()),
            option_set_key: None,
            depends_on_key: None,
            min_value: Some(1.0),
            max_value: Some(10.0),
            step_value: None,
            max_length: None,
            pattern: None,
            filterable: "RANGE".into(),
            searchable_weight: 0,
            sortable: true,
            sensitive: false,
            fact: true,
            ai_hint: None,
            position: 10,
            status: "ACTIVE".into(),
            version: 1,
        }
    }

    fn empty(expected_version: i32) -> UpdateDefinitionInput {
        UpdateDefinitionInput {
            expected_version,
            key: None,
            value_type: None,
            group_key: None,
            unit: None,
            option_set_key: None,
            depends_on_key: None,
            min: None,
            max: None,
            step: None,
            max_length: None,
            pattern: None,
            filterable: None,
            searchable_weight: None,
            sortable: None,
            sensitive: None,
            fact: None,
            ai_hint: None,
            position: None,
            status: None,
            translations: None,
            clear: None,
        }
    }

    #[test]
    fn key_and_value_type_cannot_change_but_the_same_value_is_accepted() {
        let mut same = empty(1);
        same.key = Some("area".into());
        same.value_type = Some("DECIMAL".into());
        assert!(record().apply(&same).is_ok());
        let mut other_key = empty(1);
        other_key.key = Some("surface".into());
        assert_eq!(record().apply(&other_key).unwrap_err().code().as_str(), "ATTRIBUTE_TYPE_IMMUTABLE");
        let mut other_type = empty(1);
        other_type.value_type = Some("INTEGER".into());
        assert_eq!(record().apply(&other_type).unwrap_err().code().as_str(), "ATTRIBUTE_TYPE_IMMUTABLE");
    }

    #[test]
    fn provided_fields_replace_and_cleared_fields_become_null() {
        let mut input = empty(1);
        input.max = Some(50.0);
        input.position = Some(30);
        input.clear = Some(vec!["unit".into(), "min".into()]);
        let mut item = record();
        item.apply(&input).unwrap();
        assert_eq!((item.unit, item.min_value, item.max_value, item.position), (None, None, Some(50.0), 30));
        let mut bad = empty(1);
        bad.clear = Some(vec!["key".into()]);
        assert!(record().apply(&bad).is_err());
    }
}
