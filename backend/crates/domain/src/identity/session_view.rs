use kernel::auth::Actor;
use kernel::error::{codes, Error, Result};
use kernel::permissions::Scope;
use serde::Serialize;
use sqlx::PgPool;
use utoipa::ToSchema;

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SessionUser {
    pub id: String,
    pub first_name: Option<String>,
    pub last_name: Option<String>,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub role: String,
    pub city: String,
    pub preferred_language: String,
    pub whatsapp_notifications: bool,
    pub avatar_url: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PermissionGrantView {
    pub permission: String,
    pub scope_type: String,
    pub scope_id: Option<String>,
    pub owner_id: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SessionOwner {
    pub owner_id: String,
    pub display_name: String,
    pub is_primary: bool,
    pub logo_url: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SessionView {
    pub user: SessionUser,
    pub permissions: Vec<PermissionGrantView>,
    pub owners: Vec<SessionOwner>,
}

type AccountRow = (String, Option<String>, Option<String>, Option<String>, Option<String>, Option<String>, String, bool);

fn scope_view(scope: &Scope) -> (String, Option<String>) {
    match scope {
        Scope::Platform => ("PLATFORM".into(), None),
        Scope::Owner(id) => ("OWNER".into(), Some(id.as_str().to_string())),
        Scope::Property(id) => ("PROPERTY".into(), Some(id.as_str().to_string())),
        Scope::Category(id) => ("CATEGORY".into(), Some(id.as_str().to_string())),
    }
}

fn owner_for(scope: &Scope, property_owners: &std::collections::HashMap<String, String>) -> Option<String> {
    match scope {
        Scope::Platform | Scope::Category(_) => None,
        Scope::Owner(id) => Some(id.as_str().to_string()),
        Scope::Property(id) => property_owners.get(id.as_str()).cloned(),
    }
}

pub async fn session_view(pool: &PgPool, actor: &Actor) -> Result<SessionView> {
    let row = sqlx::query_as::<_, AccountRow>(
        "SELECT id, first_name, last_name, email, phone, role, preferred_language, whatsapp_notifications FROM identity_users WHERE id = $1 AND status = 'ACTIVE'",
    )
    .bind(actor.user_id().as_str())
    .fetch_optional(pool)
    .await?
    .ok_or_else(|| Error::unauthorized(codes::AUTH_REQUIRED))?;
    let (id, first_name, last_name, email, phone, role, preferred_language, whatsapp_notifications) = row;
    let owners = sqlx::query_as::<_, (String, String, bool)>(
        "SELECT h.id, h.display_name, m.is_primary FROM owner_members m JOIN owners h ON h.id = m.owner_id WHERE m.user_id = $1 AND m.status = 'ACTIVE' AND h.status = 'ACTIVE' ORDER BY h.display_name, h.id",
    )
    .bind(&id)
    .fetch_all(pool)
    .await?
    .into_iter()
    .map(|(owner_id, display_name, is_primary)| SessionOwner { owner_id, display_name, is_primary, logo_url: None })
    .collect();
    let property_owners: std::collections::HashMap<String, String> = sqlx::query_as::<_, (String, String)>(
        "SELECT scope_id, owner_id FROM identity_grants WHERE user_id = $1 AND scope_type = 'PROPERTY' AND owner_id IS NOT NULL",
    )
    .bind(&id)
    .fetch_all(pool)
    .await?
    .into_iter()
    .collect();
    let mut permissions: Vec<PermissionGrantView> = actor
        .access
        .grants
        .iter()
        .map(|grant| {
            let (scope_type, scope_id) = scope_view(&grant.scope);
            let owner_id = owner_for(&grant.scope, &property_owners);
            PermissionGrantView { permission: grant.permission.clone(), scope_type, scope_id, owner_id }
        })
        .collect();
    permissions.sort_by(|left, right| {
        left.permission
            .cmp(&right.permission)
            .then_with(|| left.scope_id.cmp(&right.scope_id))
    });
    permissions.dedup_by(|left, right| left.permission == right.permission && left.scope_id == right.scope_id);
    Ok(SessionView {
        user: SessionUser {
            id,
            first_name,
            last_name,
            email,
            phone,
            role: role.unwrap_or_else(|| "guest".into()),
            city: actor.city.code().to_string(),
            preferred_language,
            whatsapp_notifications,
            avatar_url: None,
        },
        permissions,
        owners,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use kernel::ids::{OwnerId, PropertyId};

    #[test]
    fn scopes_render_for_the_client() {
        assert_eq!(scope_view(&Scope::Platform), ("PLATFORM".into(), None));
        assert_eq!(
            scope_view(&Scope::Owner(OwnerId::new("h1"))),
            ("OWNER".into(), Some("h1".into()))
        );
        assert_eq!(
            scope_view(&Scope::Property(PropertyId::new("p1"))),
            ("PROPERTY".into(), Some("p1".into()))
        );
    }
}
