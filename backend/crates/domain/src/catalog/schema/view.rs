use std::collections::HashMap;

use serde::Serialize;
use serde_json::Value;
use utoipa::ToSchema;

use super::types::{AttributeSpec, CategoryRules, EffectiveSchema, GroupSpec, Label, OptionSpec};
use crate::catalog::locale::{pick, pick_or_empty};

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SchemaView {
    pub category: SchemaCategoryView,
    pub groups: Vec<GroupView>,
    pub attributes: Vec<AttributeView>,
    pub option_sets: HashMap<String, Vec<OptionView>>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SchemaCategoryView {
    pub id: String,
    pub slug: String,
    pub path: String,
    pub name: String,
    pub breadcrumb: Vec<CrumbView>,
    pub rules: RulesView,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CrumbView {
    pub id: String,
    pub slug: String,
    pub name: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RulesView {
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

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct GroupView {
    pub key: String,
    pub label: String,
    pub position: i32,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AttributeView {
    pub key: String,
    pub group_key: String,
    pub value_type: String,
    pub unit: Option<String>,
    pub label: String,
    pub help: Option<String>,
    pub required: String,
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub step: Option<f64>,
    pub max_length: Option<i32>,
    pub pattern: Option<String>,
    pub option_set: Option<String>,
    pub depends_on_key: Option<String>,
    pub filterable: String,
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

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OptionView {
    pub code: String,
    pub parent_code: Option<String>,
    pub label: String,
    pub position: i32,
    #[schema(value_type = Object)]
    pub meta: Value,
}

impl RulesView {
    pub fn from_rules(rules: &CategoryRules) -> Self {
        Self {
            listing_types: rules.listing_types.clone(),
            price_models: rules.price_models.clone(),
            price_periods: rules.price_periods.clone(),
            expiry_days: rules.expiry_days,
            photos_min: rules.photos_min,
            photos_max: rules.photos_max,
            moderation_level: rules.moderation_level.clone(),
            contact_mode: rules.contact_mode.clone(),
            seller_types: rules.seller_types.clone(),
            allows_wanted: rules.allows_wanted,
            vertical_modules: rules.vertical_modules.clone(),
        }
    }
}

fn label_for(labels: &HashMap<String, Label>, lang: &str) -> (String, Option<String>) {
    let texts: HashMap<String, String> = labels.iter().map(|(locale, label)| (locale.clone(), label.label.clone())).collect();
    let picked = pick(&texts, lang).cloned().unwrap_or_default();
    let help = labels
        .get(lang)
        .and_then(|label| label.help.clone())
        .or_else(|| labels.get(crate::catalog::locale::BASE_LOCALE).and_then(|label| label.help.clone()));
    (picked, help)
}

impl GroupView {
    fn from_spec(spec: &GroupSpec, lang: &str) -> Self {
        Self { key: spec.key.clone(), label: pick_or_empty(&spec.labels, lang), position: spec.position }
    }
}

impl AttributeView {
    fn from_spec(spec: &AttributeSpec, lang: &str) -> Self {
        let (label, help) = label_for(&spec.labels, lang);
        Self {
            key: spec.key.clone(),
            group_key: spec.group_key.clone(),
            value_type: spec.value_type.as_str().to_string(),
            unit: spec.unit.clone(),
            label,
            help,
            required: spec.required.as_str().to_string(),
            min: spec.min,
            max: spec.max,
            step: spec.step,
            max_length: spec.max_length,
            pattern: spec.pattern.clone(),
            option_set: spec.option_set.clone(),
            depends_on_key: spec.depends_on_key.clone(),
            filterable: spec.filterable.as_str().to_string(),
            searchable_weight: spec.searchable_weight,
            sortable: spec.sortable,
            sensitive: spec.sensitive,
            fact: spec.fact,
            show_on_card: spec.show_on_card,
            card_position: spec.card_position,
            show_on_detail: spec.show_on_detail,
            position: spec.position,
            filter_position: spec.filter_position,
            ai_hint: spec.ai_hint.clone(),
            version: spec.version,
        }
    }
}

impl OptionView {
    pub fn from_spec(spec: &OptionSpec, lang: &str) -> Self {
        Self {
            code: spec.code.clone(),
            parent_code: spec.parent_code.clone(),
            label: pick(&spec.labels, lang).cloned().unwrap_or_else(|| spec.code.clone()),
            position: spec.position,
            meta: spec.meta.clone(),
        }
    }
}

impl SchemaView {
    pub fn from_schema(schema: &EffectiveSchema, lang: &str) -> Self {
        let category = &schema.category;
        Self {
            category: SchemaCategoryView {
                id: category.id.clone(),
                slug: category.slug.clone(),
                path: category.path.clone(),
                name: pick_or_empty(&category.names, lang),
                breadcrumb: category
                    .breadcrumb
                    .iter()
                    .map(|crumb| CrumbView { id: crumb.id.clone(), slug: crumb.slug.clone(), name: pick_or_empty(&crumb.names, lang) })
                    .collect(),
                rules: RulesView::from_rules(&schema.rules),
            },
            groups: schema.groups.iter().map(|group| GroupView::from_spec(group, lang)).collect(),
            attributes: schema.attributes.iter().map(|spec| AttributeView::from_spec(spec, lang)).collect(),
            option_sets: schema
                .option_sets
                .iter()
                .map(|(key, options)| (key.clone(), options.iter().map(|option| OptionView::from_spec(option, lang)).collect()))
                .collect(),
        }
    }
}
