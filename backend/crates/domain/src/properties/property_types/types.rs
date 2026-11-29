use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct PropertyTypePageQuery {
    pub offer_kind: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct PropertyTypeListQuery {
    pub search: Option<String>,
    pub status: Option<String>,
    pub offer_kind: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PropertyTypeInput {
    pub name_en: String,
    pub name_fr: String,
    pub icon: String,
    pub sort_order: Option<i32>,
    pub active: Option<bool>,
    #[serde(default)]
    pub fields: Vec<String>,
    #[serde(default)]
    pub required_fields: Vec<String>,
    #[serde(default)]
    pub offer_kinds: Vec<String>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PropertyTypeView {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub icon: String,
    pub sort_order: i32,
    pub active: bool,
    pub fields: Vec<String>,
    pub required_fields: Vec<String>,
    pub offer_kinds: Vec<String>,
    pub property_count: i64,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PropertyTypePublicView {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub icon: String,
    pub sort_order: i32,
    pub fields: Vec<String>,
    pub required_fields: Vec<String>,
    pub offer_kinds: Vec<String>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct PropertyTypeRecord {
    pub code: String,
    pub active: bool,
    pub fields: Vec<String>,
    pub required_fields: Vec<String>,
}

#[derive(Debug, Clone, Default, PartialEq)]
pub struct PropertyTypeFields {
    pub property_type: Option<String>,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
}

impl PropertyTypeFields {
    pub fn declared(&self) -> Vec<&'static str> {
        let mut fields = Vec::new();
        if self.area_sqm.is_some() {
            fields.push("area");
        }
        if self.plot_area_sqm.is_some() {
            fields.push("plotArea");
        }
        if self.bedrooms.is_some() {
            fields.push("bedrooms");
        }
        if self.bathrooms.is_some() {
            fields.push("bathrooms");
        }
        if self.rooms.is_some() {
            fields.push("rooms");
        }
        if self.document_type.is_some() {
            fields.push("documentType");
        }
        fields
    }

    pub fn has_values(&self) -> bool {
        !self.declared().is_empty()
    }

    pub fn has_field(&self, field: &str) -> bool {
        self.declared().contains(&field)
    }
}
