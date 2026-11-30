use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

pub const QUEUED: &str = "QUEUED";
pub const WORKING: &str = "WORKING";
pub const NEEDS_INFORMATION: &str = "NEEDS_INFORMATION";
pub const READY_FOR_REVIEW: &str = "READY_FOR_REVIEW";
pub const COMPLETED: &str = "COMPLETED";
pub const FAILED: &str = "FAILED";
pub const CANCELLED: &str = "CANCELLED";

pub const STATUSES: [&str; 7] = [QUEUED, WORKING, NEEDS_INFORMATION, READY_FOR_REVIEW, COMPLETED, FAILED, CANCELLED];
pub const REQUEST_LIMIT: usize = 4000;
pub const PHOTOS_ONLY_REQUEST_EN: &str = "Create a post from the attached photos.";
pub const PHOTOS_ONLY_REQUEST_FR: &str = "Créer une annonce à partir des photos jointes.";
pub const ANSWER_LIMIT: usize = 2000;
pub const ATTACHMENT_LIMIT: usize = 6;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentCreateTaskInput {
    pub owner_id: String,
    pub request: String,
    pub property_id: Option<String>,
    pub offer_id: Option<String>,
    pub locale: Option<String>,
    #[serde(default)]
    pub allow_submit: bool,
    #[serde(default)]
    pub attachments: Vec<AgentAttachmentInput>,
    pub idempotency_key: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentAttachmentInput {
    pub file_name: String,
    pub mime_type: String,
    pub content_base64: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentAnswerInput {
    pub question_id: String,
    pub answer: String,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentTaskListQuery {
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct TaskRow {
    pub id: String,
    pub city_id: String,
    pub owner_id: String,
    pub user_id: String,
    pub user_role: String,
    pub status: String,
    pub request: String,
    pub locale: String,
    pub allow_submit: bool,
    pub property_id: Option<String>,
    pub offer_id: Option<String>,
    pub summary: Option<String>,
    pub error_code: Option<String>,
    pub current_step: Option<String>,
    pub step_count: i32,
    pub retry_count: i32,
    pub model: Option<String>,
    pub input_tokens: i64,
    pub output_tokens: i64,
    pub credits: i32,
    pub cost_cdf: i64,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentTaskView {
    pub id: String,
    pub owner_id: String,
    pub status: String,
    pub request: String,
    pub locale: String,
    pub allow_submit: bool,
    pub property_id: Option<String>,
    pub offer_id: Option<String>,
    pub summary: Option<String>,
    pub error_code: Option<String>,
    pub current_step: Option<String>,
    pub step_count: i32,
    pub retry_count: i32,
    pub model: Option<String>,
    pub tokens_used: i64,
    pub credits: i32,
    pub cost_cdf: i64,
    pub version: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

impl TaskRow {
    pub fn into_view(self) -> AgentTaskView {
        AgentTaskView {
            id: self.id,
            owner_id: self.owner_id,
            status: self.status,
            request: self.request,
            locale: self.locale,
            allow_submit: self.allow_submit,
            property_id: self.property_id,
            offer_id: self.offer_id,
            summary: self.summary,
            error_code: self.error_code,
            current_step: self.current_step,
            step_count: self.step_count,
            retry_count: self.retry_count,
            model: self.model,
            tokens_used: self.input_tokens + self.output_tokens,
            credits: self.credits,
            cost_cdf: self.cost_cdf,
            version: self.version,
            created_at: self.created_at,
            updated_at: self.updated_at,
        }
    }
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentStepView {
    pub position: i32,
    pub tool: String,
    pub status: String,
    pub error_code: Option<String>,
    pub record_type: Option<String>,
    pub record_id: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentQuestionView {
    pub id: String,
    pub field_path: Option<String>,
    pub prompt: String,
    pub status: String,
    pub answer: Option<String>,
    pub created_at: DateTime<Utc>,
    pub answered_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AttachmentView {
    pub id: String,
    pub file_name: String,
    pub attached_type: Option<String>,
    pub attached_id: Option<String>,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct AttachmentRow {
    pub id: String,
    pub file_name: String,
    pub mime_type: String,
    pub storage_key: String,
    pub attached_type: Option<String>,
    pub attached_id: Option<String>,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentEvidenceView {
    pub id: String,
    pub task_id: String,
    pub record_type: String,
    pub record_id: String,
    pub field_path: String,
    pub value: String,
    pub source: String,
    pub detail: String,
    pub media_ids: serde_json::Value,
    pub confidence: Option<f32>,
    pub needs_confirmation: bool,
    pub status: String,
    pub replacement: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentRejectInput {
    pub replacement: Option<String>,
    #[serde(default)]
    pub clear: bool,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentBatchInput {
    pub owner_id: String,
    pub request: String,
    pub property_ids: Vec<String>,
    pub locale: Option<String>,
    #[serde(default)]
    pub allow_submit: bool,
    pub idempotency_key: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct AgentUsageQuery {
    pub owner_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentForgottenView {
    pub id: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentUsageView {
    pub balance_cdf: i64,
    pub purchased_cdf: i64,
    pub cdf_per_credit: i64,
    pub tokens_per_credit: i64,
    pub credits: i64,
    pub enabled: bool,
    pub task_token_limit: i64,
}

#[derive(Debug, sqlx::FromRow)]
pub struct EvidenceRow {
    pub owner_id: String,
    pub record_type: String,
    pub record_id: String,
    pub field_path: String,
    pub status: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentEvidenceAckView {
    pub id: String,
    pub status: String,
}

#[derive(Debug, Deserialize, IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct EvidenceQuery {
    pub record_type: String,
    pub record_id: String,
}

#[derive(Debug, Clone, sqlx::FromRow, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ObservationView {
    pub id: String,
    pub record_type: String,
    pub record_id: String,
    pub observation: serde_json::Value,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentLinkView {
    pub record_type: String,
    pub record_id: String,
    pub route: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentTaskDetailView {
    pub task: AgentTaskView,
    pub steps: Vec<AgentStepView>,
    pub questions: Vec<AgentQuestionView>,
    pub links: Vec<AgentLinkView>,
    pub observations: Vec<ObservationView>,
    pub attachments: Vec<AttachmentView>,
    pub evidence: Vec<AgentEvidenceView>,
}
