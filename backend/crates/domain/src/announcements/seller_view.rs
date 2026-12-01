use chrono::{DateTime, Utc};
use serde::Serialize;
use utoipa::ToSchema;

use super::contact_mask::mask_number;

#[derive(Debug, sqlx::FromRow)]
pub struct SellerRow {
    pub id: String,
    pub display_name: String,
    pub kind: String,
    pub city: String,
    pub verified: bool,
    pub member_since: DateTime<Utc>,
    pub live_offers: i64,
    pub followers: i64,
    pub whatsapp: Option<String>,
    pub logo_key: Option<String>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SellerProfile {
    pub id: String,
    pub display_name: String,
    pub kind: String,
    pub city: String,
    pub verified: bool,
    pub member_since: DateTime<Utc>,
    pub live_offers: i64,
    pub followers: i64,
    pub contact_mask: Option<String>,
    pub logo_url: Option<String>,
}

impl From<SellerRow> for SellerProfile {
    fn from(row: SellerRow) -> Self {
        Self {
            id: row.id,
            display_name: row.display_name,
            kind: row.kind,
            city: row.city,
            verified: row.verified,
            member_since: row.member_since,
            live_offers: row.live_offers,
            followers: row.followers,
            contact_mask: row.whatsapp.as_deref().and_then(mask_number),
            logo_url: None,
        }
    }
}

#[derive(Debug, serde::Deserialize, utoipa::IntoParams)]
#[serde(rename_all = "camelCase")]
#[into_params(parameter_in = Query)]
pub struct FollowingQuery {
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FollowState {
    pub following: bool,
    pub followers: i64,
}
