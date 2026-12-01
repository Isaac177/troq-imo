use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct BulkOfferTarget {
    pub id: String,
    pub expected_version: i32,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct BulkDecisionInput {
    pub decision: String,
    #[serde(default)]
    pub reason_code: Option<String>,
    #[serde(default)]
    pub guidance: Option<String>,
    pub offers: Vec<BulkOfferTarget>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct BulkDecisionItem {
    pub id: String,
    pub ok: bool,
    pub status: Option<String>,
    pub version: Option<i32>,
    pub error_code: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct BulkDecisionResult {
    pub requested: i64,
    pub succeeded: i64,
    pub failed: i64,
    pub items: Vec<BulkDecisionItem>,
}
