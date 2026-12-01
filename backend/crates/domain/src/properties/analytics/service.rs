use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::permissions::names::{ANALYTICS_READ, OFFERS_MODERATE};
use sqlx::PgPool;

use super::engine::{self, Target, ANALYTICS_POST_NOT_FOUND};
use super::queries;
use super::types::{AnalyticsQuery, AnalyticsView, OfferAnalyticsQuery, OwnerAnalyticsQuery, PlatformAnalyticsQuery};
use crate::properties::messages::{OWNER_NOT_FOUND, PROPERTY_NOT_FOUND};
use crate::properties::scope as access;

pub async fn for_property(pool: &PgPool, actor: &Actor, property_id: &str, query: AnalyticsQuery) -> Result<AnalyticsView> {
    let property = access::property_for(pool, actor, property_id, ANALYTICS_READ).await?;
    let target = Target {
        city: &property.city,
        timezone: &property.timezone,
        owner_id: Some(&property.operator_id),
        property_id: Some(&property.id),
        offer_id: query.offer_id.as_deref(),
    };
    engine::build(pool, target, query.days).await
}

pub async fn for_owner(pool: &PgPool, actor: &Actor, owner_id: &str, query: OwnerAnalyticsQuery) -> Result<AnalyticsView> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(OWNER_NOT_FOUND));
    }
    actor.require_scoped(ANALYTICS_READ, Some(owner_id), None)?;
    let property_id = query.property_id.as_deref().map(str::trim).filter(|value| !value.is_empty());
    if let Some(id) = property_id {
        if !queries::property_in_owner(pool, owner_id, id).await? {
            return Err(Error::not_found(PROPERTY_NOT_FOUND));
        }
    }
    let target = Target {
        city: actor.city.code(),
        timezone: actor.city.timezone(),
        owner_id: Some(owner_id),
        property_id,
        offer_id: query.offer_id.as_deref(),
    };
    engine::build(pool, target, query.days).await
}

pub async fn for_offer(pool: &PgPool, actor: &Actor, offer_id: &str, query: OfferAnalyticsQuery) -> Result<AnalyticsView> {
    let (owner_id, property_id, city) = queries::offer_owner(pool, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(ANALYTICS_POST_NOT_FOUND))?;
    if !actor.access.is_member_of(&owner_id) {
        return Err(Error::not_found(ANALYTICS_POST_NOT_FOUND));
    }
    let resource_city = City::from_code(&city)?;
    actor.ensure_city(resource_city)?;
    actor.require_scoped(ANALYTICS_READ, Some(&owner_id), property_id.as_deref())?;
    let target = Target {
        city: &city,
        timezone: resource_city.timezone(),
        owner_id: Some(&owner_id),
        property_id: property_id.as_deref(),
        offer_id: Some(offer_id),
    };
    engine::build(pool, target, query.days).await
}

pub async fn for_platform(pool: &PgPool, actor: &Actor, query: PlatformAnalyticsQuery) -> Result<AnalyticsView> {
    actor.require_platform(OFFERS_MODERATE)?;
    let clean = |value: &Option<String>| value.as_deref().map(str::trim).filter(|text| !text.is_empty()).map(str::to_string);
    let owner_id = clean(&query.owner_id);
    let property_id = clean(&query.property_id);
    let target = Target {
        city: actor.city.code(),
        timezone: actor.city.timezone(),
        owner_id: owner_id.as_deref(),
        property_id: property_id.as_deref(),
        offer_id: query.offer_id.as_deref(),
    };
    engine::build(pool, target, query.days).await
}
