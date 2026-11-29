use kernel::auth::Actor;
use kernel::error::Result;
use kernel::permissions::names::{BILLING_READ, PROPERTIES_MODERATE};
use kernel::{City, Error};
use sqlx::PgPool;

use super::messages::{OWNER_NOT_FOUND, OWNER_REQUIRED};

pub fn require_staff(actor: &Actor) -> Result<()> {
    actor.require_platform(PROPERTIES_MODERATE)
}

pub async fn ensure_owner(pool: &PgPool, owner_id: &str, city: City) -> Result<()> {
    let found: Option<String> = sqlx::query_scalar("SELECT id FROM owners WHERE id = $1 AND city_id = $2")
        .bind(owner_id)
        .bind(city.code())
        .fetch_optional(pool)
        .await?;
    found.map(|_| ()).ok_or_else(|| Error::not_found(OWNER_NOT_FOUND))
}

pub async fn authorize_owner_read(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<()> {
    if owner_id.trim().is_empty() {
        return Err(Error::bad_request(OWNER_REQUIRED));
    }
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(OWNER_NOT_FOUND));
    }
    actor.require_scoped(BILLING_READ, Some(owner_id), None)?;
    ensure_owner(pool, owner_id, actor.city).await
}
