use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

pub const ROLE_ALL: &str = "all";
pub const ROLE_HOSTS: &str = "hosts";
pub const ROLE_USERS: &str = "users";
pub const ROLES: [&str; 3] = [ROLE_ALL, ROLE_HOSTS, ROLE_USERS];

#[derive(Debug, Deserialize, Default, IntoParams)]
#[serde(rename_all = "camelCase", default)]
#[into_params(parameter_in = Query)]
pub struct AdminUserListQuery {
    pub role: Option<String>,
    pub search: Option<String>,
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Clone, Serialize, ToSchema, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct AdminUserSummary {
    pub id: String,
    pub first_name: Option<String>,
    pub last_name: Option<String>,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub status: String,
    pub home_city: String,
    pub owner_count: i64,
    pub platform_permission_count: i64,
    pub created_at: DateTime<Utc>,
    pub last_login_at: Option<DateTime<Utc>>,
    #[sqlx(skip)]
    pub avatar_url: Option<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminUserCounts {
    pub all: i64,
    pub hosts: i64,
    pub users: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminUserList {
    pub items: Vec<AdminUserSummary>,
    pub total: i64,
    pub page: u32,
    pub page_size: u32,
    pub counts: AdminUserCounts,
}

#[derive(Debug, Clone, Serialize, ToSchema, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct AdminUserOwner {
    pub owner_id: String,
    pub display_name: String,
    pub status: String,
    pub is_primary: bool,
}

#[derive(Debug, Clone, Serialize, ToSchema, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct AdminUserOverride {
    pub permission: String,
    pub scope_type: String,
    pub scope_id: Option<String>,
    pub effect: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AdminUserDetail {
    pub user: AdminUserSummary,
    pub owners: Vec<AdminUserOwner>,
    pub platform_permissions: Vec<String>,
    pub overrides: Vec<AdminUserOverride>,
    pub grantable: Vec<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SetPlatformPermissions {
    pub permissions: Vec<String>,
}
