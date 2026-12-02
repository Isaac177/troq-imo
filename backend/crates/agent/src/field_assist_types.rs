use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

pub const MODE_TRANSLATE: &str = "translate";
pub const MODE_PREFILL: &str = "prefill";
pub const MODE_REFINE: &str = "refine";
pub const WRITABLE_FIELDS: [&str; 8] = ["nameEn", "nameFr", "titleEn", "titleFr", "descriptionEn", "descriptionFr", "houseRulesEn", "houseRulesFr"];
pub const CONTEXT_FIELDS: &[&str] = &[
    "nameEn", "nameFr", "titleEn", "titleFr", "descriptionEn", "descriptionFr", "houseRulesEn", "houseRulesFr", "neighborhood", "addressLine",
    "listingType", "categoryPath", "price", "amenities", "petsPolicy", "smokingPolicy",
];
pub const TEXT_LIMIT: usize = 4000;

pub fn is_context_field(field: &str) -> bool {
    CONTEXT_FIELDS.contains(&field)
        || (field.len() >= 2
            && field.len() <= 64
            && field.starts_with(|character: char| character.is_ascii_lowercase())
            && field.chars().all(|character| character.is_ascii_lowercase() || character.is_ascii_digit() || character == '_'))
}


#[derive(Debug, Clone, Deserialize, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentFieldValue {
    pub field: String,
    pub value: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentFieldAssistInput {
    pub owner_id: String,
    pub mode: String,
    pub fields: Vec<String>,
    pub source_text: Option<String>,
    #[serde(default)]
    pub known: Vec<AgentFieldValue>,
    pub draft_id: Option<String>,
    pub property_id: Option<String>,
    pub offer_id: Option<String>,
    #[serde(default)]
    pub current: Vec<AgentFieldValue>,
    #[serde(default)]
    pub history: Vec<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentFieldAssistView {
    pub values: Vec<AgentFieldValue>,
}
