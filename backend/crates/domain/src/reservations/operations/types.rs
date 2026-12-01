use chrono::{DateTime, Utc};
use kernel::numbering::NumberScope;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::FromRow;
use utoipa::{IntoParams, ToSchema};

use crate::reservations::support::record_number;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateTaskInput {
    pub task_type: String,
    pub property_id: String,
    pub physical_unit_id: Option<String>,
    pub reservation_item_id: Option<String>,
    pub priority: Option<String>,
    #[serde(default)]
    pub checklist: Vec<String>,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct TaskListQuery {
    pub property_id: String,
    pub state: Option<String>,
    pub task_type: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TransitionInput {
    pub action: String,
    pub expected_version: i32,
}

#[derive(Debug, Clone, FromRow)]
pub struct TaskRow {
    pub id: String,
    pub city_id: String,
    pub record_number: i64,
    pub property_id: String,
    pub physical_unit_id: Option<String>,
    pub reservation_item_id: Option<String>,
    pub task_type: String,
    pub assignee_user_id: Option<String>,
    pub state: String,
    pub priority: String,
    pub checklist: Value,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub completed_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TaskView {
    pub id: String,
    pub record_number: String,
    pub property_id: String,
    pub physical_unit_id: Option<String>,
    pub reservation_item_id: Option<String>,
    pub task_type: String,
    pub assignee_user_id: Option<String>,
    pub state: String,
    pub priority: String,
    #[schema(value_type = Vec<String>)]
    pub checklist: Value,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub completed_at: Option<DateTime<Utc>>,
}

impl From<TaskRow> for TaskView {
    fn from(row: TaskRow) -> Self {
        Self {
            record_number: record_number(NumberScope::OperationsTask, &row.city_id, row.record_number),
            id: row.id,
            property_id: row.property_id,
            physical_unit_id: row.physical_unit_id,
            reservation_item_id: row.reservation_item_id,
            task_type: row.task_type,
            assignee_user_id: row.assignee_user_id,
            state: row.state,
            priority: row.priority,
            checklist: row.checklist,
            version: row.version,
            created_at: row.created_at,
            updated_at: row.updated_at,
            completed_at: row.completed_at,
        }
    }
}
