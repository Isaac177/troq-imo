use kernel::auth::Actor;
use kernel::error::Result;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::PROPERTIES_READ;
use sqlx::PgPool;

use super::queries;
use super::types::ActivityView;
use crate::properties::scope;

pub async fn list(pool: &PgPool, actor: &Actor, property_id: &str, page: PageRequest) -> Result<Page<ActivityView>> {
    let property = scope::property_for(pool, actor, property_id, PROPERTIES_READ).await?;
    let (rows, total) = queries::list(pool, actor.city.code(), &property.id, page).await?;
    let items = rows
        .into_iter()
        .map(|row| ActivityView {
            by_you: row.actor_user_id == actor.user_id().as_str(),
            id: row.id,
            action: row.action,
            resource_type: row.resource_type,
            resource_id: row.resource_id,
            reason: row.reason,
            created_at: row.created_at,
        })
        .collect();
    Ok(Page::new(items, total, page))
}
