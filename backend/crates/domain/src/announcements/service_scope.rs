use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{codes, Error, Result};
use kernel::permissions::names::OFFERS_MODERATE;
use sqlx::{PgPool, Postgres, Transaction};

use super::messages::{
    OFFER_MEDIA_NOT_EDITABLE, OFFER_NOT_EDITABLE, OFFER_NOT_FOUND, OFFER_OWNER_NOT_ACTIVE,
    OFFER_VERSION_CONFLICT,
};
use super::owner_view::OfferOwnerRow;
use super::category_scope::ensure_moderator;
use super::query_owner;
use super::types::{CHANGES_REQUESTED, DRAFT, PAUSED, REMOVED};

pub async fn owner_access(
    pool: &PgPool,
    actor: &Actor,
    owner_id: &str,
    permission: &str,
) -> Result<()> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    let Some((status, city)) = query_owner::owner_state(pool, owner_id).await? else {
        return Err(Error::not_found(codes::NOT_FOUND));
    };
    if city != actor.city.code() {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    if status != "ACTIVE" {
        return Err(Error::conflict(OFFER_OWNER_NOT_ACTIVE));
    }
    actor.require_scoped(permission, Some(owner_id), None)
}

pub async fn owned_offer(
    pool: &PgPool,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    permission: &str,
) -> Result<OfferOwnerRow> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(OFFER_NOT_FOUND));
    }
    let offer = query_owner::find_owned(pool, owner_id, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    if query_owner::owner_state(pool, owner_id)
        .await?
        .map(|(status, _)| status)
        .as_deref()
        != Some("ACTIVE")
    {
        return Err(Error::conflict(OFFER_OWNER_NOT_ACTIVE));
    }
    actor.ensure_city(City::from_code(&offer.city_id)?)?;
    actor.require_scoped(permission, Some(owner_id), offer.property_id.as_deref())?;
    Ok(offer)
}

pub async fn locked_offer(
    tx: &mut Transaction<'_, Postgres>,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    permission: &str,
) -> Result<OfferOwnerRow> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(OFFER_NOT_FOUND));
    }
    let offer = query_owner::lock(tx, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    if offer.owner_id != owner_id {
        return Err(Error::not_found(OFFER_NOT_FOUND));
    }
    if query_owner::owner_state_tx(tx, owner_id)
        .await?
        .map(|(status, _)| status)
        .as_deref()
        != Some("ACTIVE")
    {
        return Err(Error::conflict(OFFER_OWNER_NOT_ACTIVE));
    }
    actor.ensure_city(City::from_code(&offer.city_id)?)?;
    actor.require_scoped(permission, Some(owner_id), offer.property_id.as_deref())?;
    Ok(offer)
}

pub async fn admin_offer(
    pool: &PgPool,
    actor: &Actor,
    offer_id: &str,
    permission: &str,
) -> Result<OfferOwnerRow> {
    let offer = query_owner::find(pool, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    actor.ensure_city(City::from_code(&offer.city_id)?)?;
    let mut conn = pool.acquire().await?;
    ensure_moderator(&mut conn, actor, permission, offer.category_id.as_deref()).await?;
    Ok(offer)
}

pub async fn locked_admin_offer(
    tx: &mut Transaction<'_, Postgres>,
    actor: &Actor,
    offer_id: &str,
) -> Result<OfferOwnerRow> {
    let offer = query_owner::lock(tx, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    actor.ensure_city(City::from_code(&offer.city_id)?)?;
    ensure_moderator(tx, actor, OFFERS_MODERATE, offer.category_id.as_deref()).await?;
    Ok(offer)
}

pub fn ensure_editable(offer: &OfferOwnerRow) -> Result<()> {
    if matches!(offer.status.as_str(), DRAFT | CHANGES_REQUESTED | PAUSED) {
        Ok(())
    } else {
        Err(Error::conflict(OFFER_NOT_EDITABLE)
            .with_params(serde_json::json!({ "status": offer.status })))
    }
}

pub fn ensure_media_editable(offer: &OfferOwnerRow) -> Result<()> {
    if matches!(offer.status.as_str(), DRAFT | CHANGES_REQUESTED | PAUSED) {
        Ok(())
    } else if offer.status == REMOVED {
        Err(Error::not_found(OFFER_NOT_FOUND))
    } else {
        Err(Error::conflict(OFFER_MEDIA_NOT_EDITABLE)
            .with_params(serde_json::json!({ "status": offer.status })))
    }
}

pub fn ensure_version(actual: i32, expected: i32) -> Result<()> {
    if actual == expected {
        Ok(())
    } else {
        Err(Error::conflict(OFFER_VERSION_CONFLICT)
            .with_params(serde_json::json!({ "expected": expected, "actual": actual })))
    }
}
