use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

pub const SUBMITTED: &str = "SUBMITTED";
pub const VIEWED: &str = "VIEWED";
pub const SHORTLISTED: &str = "SHORTLISTED";
pub const INTERVIEW: &str = "INTERVIEW";
pub const REJECTED: &str = "REJECTED";
pub const HIRED: &str = "HIRED";
pub const WITHDRAWN: &str = "WITHDRAWN";

pub const STATUSES: [&str; 7] = [SUBMITTED, VIEWED, SHORTLISTED, INTERVIEW, REJECTED, HIRED, WITHDRAWN];

pub const SIDE_CANDIDATE: &str = "CANDIDATE";
pub const SIDE_EMPLOYER: &str = "EMPLOYER";
pub const SIDE_SYSTEM: &str = "SYSTEM";

pub const COVER_LIMIT: usize = 2000;
pub const NOTE_LIMIT: usize = 1000;
pub const MESSAGE_LIMIT: usize = 2000;
pub const DAILY_LIMIT: i64 = 20;
pub const CV_MAX_BYTES: usize = 3 * 1024 * 1024;
pub const CV_LINK_SECONDS: u64 = 300;
pub const REMINDER_AFTER_DAYS: i32 = 3;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CvInput {
    pub file_name: String,
    pub mime_type: String,
    pub content: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ApplyInput {
    pub resume_listing_id: Option<String>,
    pub cover_message: Option<String>,
    pub cv: Option<CvInput>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct StatusInput {
    pub status: String,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct MessageInput {
    pub body: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SharingInput {
    pub share_contact: bool,
    pub share_cv: bool,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct GuestApplicationQuery {
    pub status: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct OwnerApplicationQuery {
    pub listing_id: Option<String>,
    pub status: Option<String>,
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct AdminApplicationQuery {
    pub owner_id: Option<String>,
    pub listing_id: Option<String>,
    pub status: Option<String>,
    pub q: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct PageQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct GuestApplicationItem {
    pub id: String,
    pub listing_id: String,
    pub listing_title_en: String,
    pub listing_title_fr: String,
    pub employer_name: String,
    pub resume_listing_id: Option<String>,
    pub status: String,
    pub status_note: Option<String>,
    pub chat_conversation_id: Option<String>,
    pub created_at: DateTime<Utc>,
    pub status_changed_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OwnerApplicationItem {
    pub id: String,
    pub listing_id: String,
    pub listing_title_en: String,
    pub listing_title_fr: String,
    pub applicant_user_id: String,
    pub applicant_name: String,
    pub resume_listing_id: Option<String>,
    pub status: String,
    pub has_cv: bool,
    pub cover_preview: String,
    pub chat_conversation_id: Option<String>,
    pub created_at: DateTime<Utc>,
    pub status_changed_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminApplicationItem {
    pub id: String,
    pub city_id: String,
    pub listing_id: String,
    pub listing_title_en: String,
    pub listing_title_fr: String,
    pub owner_id: String,
    pub employer_name: String,
    pub applicant_user_id: String,
    pub applicant_name: String,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub status_changed_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct StatusCount {
    pub status: String,
    pub count: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OwnerApplicationList {
    pub applications: kernel::paging::Page<OwnerApplicationItem>,
    pub totals: Vec<StatusCount>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ApplicationEventView {
    pub id: String,
    pub actor_side: String,
    pub from_status: Option<String>,
    pub to_status: String,
    pub note: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ApplicationRow {
    pub id: String,
    pub city_id: String,
    pub listing_id: String,
    pub listing_title_en: String,
    pub listing_title_fr: String,
    pub owner_id: String,
    pub applicant_user_id: String,
    pub applicant_name: String,
    pub resume_listing_id: Option<String>,
    pub cover_message: String,
    pub status: String,
    pub status_note: Option<String>,
    pub has_cv: bool,
    pub cv_file_name: Option<String>,
    pub chat_conversation_id: Option<String>,
    pub created_at: DateTime<Utc>,
    pub status_changed_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ResumeSummary {
    pub listing_id: String,
    pub title_en: String,
    pub title_fr: String,
    pub attributes: serde_json::Value,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct OwnerApplicationDetail {
    pub application: ApplicationRow,
    pub resume: Option<ResumeSummary>,
    pub events: Vec<ApplicationEventView>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct GuestApplicationDetail {
    pub application: ApplicationRow,
    pub events: Vec<ApplicationEventView>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ApplicationActionView {
    pub id: String,
    pub status: String,
    pub chat_conversation_id: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CvLink {
    pub url: String,
    pub file_name: String,
    pub expires_in_seconds: u64,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SharingView {
    pub listing_id: String,
    pub share_contact: bool,
    pub share_cv: bool,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ResumeViewItem {
    pub id: String,
    pub employer_owner_id: String,
    pub employer_name: String,
    pub viewed_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ResumeAccess {
    pub contact: bool,
    pub cv: bool,
}
