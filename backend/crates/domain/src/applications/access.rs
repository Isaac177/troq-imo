use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use sqlx::PgPool;

use super::messages::{APPLICATION_NOT_FOUND, APPLICATION_OWNER_NOT_ACTIVE};
use super::queries_apply::{self as q, LockedApplication};

pub async fn owner_access(pool: &PgPool, actor: &Actor, owner_id: &str, permission: &str) -> Result<()> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(APPLICATION_NOT_FOUND));
    }
    let Some((status, city)) = q::owner_state(pool, owner_id).await? else {
        return Err(Error::not_found(APPLICATION_NOT_FOUND));
    };
    if city != actor.city.code() {
        return Err(Error::not_found(APPLICATION_NOT_FOUND));
    }
    if status != "ACTIVE" {
        return Err(Error::conflict(APPLICATION_OWNER_NOT_ACTIVE));
    }
    actor.require_scoped(permission, Some(owner_id), None)
}

pub async fn owned_application(pool: &PgPool, actor: &Actor, owner_id: &str, id: &str, permission: &str) -> Result<LockedApplication> {
    owner_access(pool, actor, owner_id, permission).await?;
    let found = q::find(pool, id).await?.filter(|row| row.owner_id == owner_id);
    let found = found.ok_or_else(|| Error::not_found(APPLICATION_NOT_FOUND))?;
    actor.ensure_city(City::from_code(&found.city_id)?)?;
    Ok(found)
}
