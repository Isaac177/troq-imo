use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

pub const BODY_LIMIT: usize = 2000;
pub const SEND_LIMIT_PER_MINUTE: i64 = 20;

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct ConversationQuery {
    pub owner_id: Option<String>,
    pub kind: Option<String>,
    pub status: Option<String>,
    pub unread: Option<bool>,
    pub search: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct MessageQuery {
    pub owner_id: Option<String>,
    pub after_id: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct ScopeQuery {
    pub owner_id: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct StartConversation {
    pub kind: String,
    pub subject_id: Option<String>,
    pub user_id: Option<String>,
    pub owner_id: Option<String>,
    pub body: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SendMessage {
    #[serde(default)]
    pub body: String,
    pub image: Option<ChatImageInput>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ChatImageInput {
    pub mime_type: String,
    pub content: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SetStatus {
    pub status: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AssignStaff {
    pub assigned: bool,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ChatConversationView {
    pub id: String,
    pub record_number: String,
    pub kind: String,
    pub status: String,
    pub subject_type: Option<String>,
    pub subject_id: Option<String>,
    pub subject_title_en: Option<String>,
    pub subject_title_fr: Option<String>,
    pub user_id: Option<String>,
    pub user_name: Option<String>,
    pub owner_id: Option<String>,
    pub owner_name: Option<String>,
    pub assigned_staff_id: Option<String>,
    pub blocked_side: Option<String>,
    pub last_body: Option<String>,
    pub last_at: DateTime<Utc>,
    pub last_side: Option<String>,
    pub unread_count: i64,
    pub peer_read_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    #[serde(skip)]
    pub user_avatar_key: Option<String>,
    #[serde(skip)]
    pub owner_logo_key: Option<String>,
    #[sqlx(skip)]
    pub user_avatar_url: Option<String>,
    #[sqlx(skip)]
    pub owner_logo_url: Option<String>,
}

#[derive(Debug, Serialize, sqlx::FromRow, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ChatMessageView {
    pub id: String,
    pub sender_side: String,
    pub sender_name: Option<String>,
    pub body: String,
    pub kind: String,
    pub created_at: DateTime<Utc>,
    #[serde(skip)]
    pub sender_avatar_key: Option<String>,
    #[sqlx(skip)]
    pub sender_avatar_url: Option<String>,
    #[serde(skip)]
    pub image_key: Option<String>,
    #[sqlx(skip)]
    pub image_url: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UnreadView {
    pub unread_conversations: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ReadView {
    pub marked: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ConversationMessages {
    pub conversation: ChatConversationView,
    pub messages: kernel::paging::Page<ChatMessageView>,
}
