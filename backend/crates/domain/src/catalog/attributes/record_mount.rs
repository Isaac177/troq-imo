use kernel::error::Result;
use serde_json::Value;
use sqlx::FromRow;

use super::types_mount::{CreateMountInput, MountView, UpdateMountInput};
use super::validators_definition::invalid;

#[derive(Debug, Clone, FromRow)]
pub struct MountRecord {
    pub id: String,
    pub category_id: String,
    pub attribute_key: Option<String>,
    pub attribute_type: Option<String>,
    pub group_key: Option<String>,
    pub label: String,
    pub position: i32,
    pub required: String,
    pub show_on_card: bool,
    pub card_position: Option<i16>,
    pub show_on_detail: bool,
    pub filter_position: Option<i32>,
    pub excluded: bool,
    pub overrides: Value,
}

impl MountRecord {
    pub fn from_create(id: String, category_id: &str, input: &CreateMountInput) -> Self {
        Self {
            id,
            category_id: category_id.to_string(),
            attribute_key: input.attribute_key.clone(),
            attribute_type: None,
            group_key: input.group_key.clone(),
            label: String::new(),
            position: input.position.unwrap_or(0),
            required: input.required.clone().unwrap_or_else(|| "NEVER".to_string()),
            show_on_card: input.show_on_card.unwrap_or(false),
            card_position: input.card_position,
            show_on_detail: input.show_on_detail.unwrap_or(true),
            filter_position: input.filter_position,
            excluded: input.excluded.unwrap_or(false),
            overrides: input.overrides.clone().unwrap_or_else(|| Value::Object(Default::default())),
        }
    }

    pub fn apply(&mut self, input: &UpdateMountInput) -> Result<()> {
        for name in input.clear.iter().flatten() {
            match name.as_str() {
                "cardPosition" => self.card_position = None,
                "filterPosition" => self.filter_position = None,
                "overrides" => self.overrides = Value::Object(Default::default()),
                _ => return Err(invalid("clear")),
            }
        }
        if let Some(value) = input.position {
            self.position = value;
        }
        if let Some(value) = &input.required {
            self.required.clone_from(value);
        }
        if let Some(value) = input.show_on_card {
            self.show_on_card = value;
        }
        if input.card_position.is_some() {
            self.card_position = input.card_position;
        }
        if let Some(value) = input.show_on_detail {
            self.show_on_detail = value;
        }
        if input.filter_position.is_some() {
            self.filter_position = input.filter_position;
        }
        if let Some(value) = input.excluded {
            self.excluded = value;
        }
        if let Some(value) = &input.overrides {
            self.overrides = value.clone();
        }
        Ok(())
    }

    pub fn into_view(self) -> MountView {
        MountView {
            id: self.id,
            category_id: self.category_id,
            attribute_key: self.attribute_key,
            group_key: self.group_key,
            label: self.label,
            position: self.position,
            required: self.required,
            show_on_card: self.show_on_card,
            card_position: self.card_position,
            show_on_detail: self.show_on_detail,
            filter_position: self.filter_position,
            excluded: self.excluded,
            overrides: self.overrides,
        }
    }
}
