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
    pub furnished_state: Option<String>,
    pub parking_spaces: Option<i16>,
    pub floor_number: Option<i16>,
    pub total_floors: Option<i16>,
    pub year_built: Option<i16>,
    pub building_condition: Option<String>,
    pub water_supply: Option<String>,
    pub electricity_supply: Option<String>,
    pub has_guard: Option<bool>,
    pub has_fence: Option<bool>,
    pub has_camera: Option<bool>,
    pub fenced_plot: Option<bool>,
    pub road_access: Option<String>,
    pub distance_to_main_road_m: Option<i32>,
    pub available_from: Option<String>,
    pub deposit_months: Option<i16>,
    pub minimum_lease_months: Option<i16>,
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
        if self.furnished_state.is_some() {
            fields.push("furnished");
        }
        if self.parking_spaces.is_some() {
            fields.push("parking");
        }
        if self.floor_number.is_some() {
            fields.push("floor");
        }
        if self.total_floors.is_some() {
            fields.push("totalFloors");
        }
        if self.year_built.is_some() {
            fields.push("yearBuilt");
        }
        if self.building_condition.is_some() {
            fields.push("condition");
        }
        if self.water_supply.is_some() {
            fields.push("water");
        }
        if self.electricity_supply.is_some() {
            fields.push("electricity");
        }
        if self.has_guard.is_some() {
            fields.push("guard");
        }
        if self.has_fence.is_some() {
            fields.push("fence");
        }
        if self.has_camera.is_some() {
            fields.push("camera");
        }
        if self.fenced_plot.is_some() {
            fields.push("fencedPlot");
        }
        if self.road_access.is_some() {
            fields.push("roadAccess");
        }
        if self.distance_to_main_road_m.is_some() {
            fields.push("distanceToMainRoad");
        }
        if self.available_from.is_some() {
            fields.push("availableFrom");
        }
        if self.deposit_months.is_some() {
            fields.push("depositMonths");
        }
        if self.minimum_lease_months.is_some() {
            fields.push("minLeaseMonths");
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

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DocumentTypeView {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub sort_order: i32,
}
