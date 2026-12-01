use chrono::{DateTime, Utc};
use kernel::numbering::NumberScope;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::FromRow;
use utoipa::{IntoParams, ToSchema};

use crate::reservations::support::record_number;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OpenCaseInput {
    pub case_type: String,
    pub reservation_id: Option<String>,
    pub owner_id: Option<String>,
    pub reason: String,
    pub claim_amount: Option<String>,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct CaseListQuery {
    pub owner_id: String,
    pub state: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct MyCasesQuery {
    pub state: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CloseCaseInput {
    pub resolution: String,
    pub expected_version: i32,
}

#[derive(Debug, FromRow)]
pub struct CaseRow {
    pub id: String,
    pub operator_id: String,
    pub reservation_id: Option<String>,
    pub case_type: String,
    pub reason: String,
    pub parties: Value,
    pub state: String,
    pub deadline_at: DateTime<Utc>,
    pub resolution: Option<Value>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub closed_at: Option<DateTime<Utc>>,
    pub city_id: String,
    pub record_number: i64,
    pub reservation_record_number: Option<i64>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CaseView {
    pub id: String,
    pub operator_id: String,
    pub reservation_id: Option<String>,
    pub case_type: String,
    pub reason: String,
    #[schema(value_type = Object)]
    pub parties: Value,
    pub state: String,
    pub deadline_at: DateTime<Utc>,
    #[schema(value_type = Option<Object>)]
    pub resolution: Option<Value>,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub closed_at: Option<DateTime<Utc>>,
    pub record_number: String,
    pub reservation_record_number: Option<String>,
}

impl From<CaseRow> for CaseView {
    fn from(row: CaseRow) -> Self {
        let number = record_number(NumberScope::Case, &row.city_id, row.record_number);
        let reservation_number = row
            .reservation_record_number
            .map(|value| record_number(NumberScope::Reservation, &row.city_id, value));
        Self {
            id: row.id,
            operator_id: row.operator_id,
            reservation_id: row.reservation_id,
            case_type: row.case_type,
            reason: row.reason,
            parties: row.parties,
            state: row.state,
            deadline_at: row.deadline_at,
            resolution: row.resolution,
            version: row.version,
            created_at: row.created_at,
            closed_at: row.closed_at,
            record_number: number,
            reservation_record_number: reservation_number,
        }
    }
}
