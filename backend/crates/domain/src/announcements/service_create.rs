use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::numbering::NumberScope;
use kernel::outbox;
use kernel::permissions::names::OFFERS_WRITE;
use serde_json::json;
use sqlx::PgPool;

use super::events;
use super::features::StandaloneFeatures;
use super::kind_conflict::{self, KindConflict};
use super::messages::{
    OFFER_INVALID_KIND, OFFER_KIND_CONFLICT, OFFER_NOT_FOUND, OFFER_PROPERTY_FEATURES_INHERITED,
    OFFER_PROPERTY_NOT_FOUND,
};
use super::offer_inputs::CreateOfferInput;
use super::owner_view::OfferOwnerView;
use super::query_owner;
use super::readiness::property_error;
use super::service::with_cover;
use super::service_scope::owner_access;
use super::standalone_catalog;
use super::standalone_validators;
use super::types::DRAFT;
use super::validators;

pub async fn create(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    input: CreateOfferInput,
) -> Result<OfferOwnerView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    owner_access(pool, actor, owner_id, OFFERS_WRITE).await?;
    let kind = validators::kind(&input.offer_kind)?;
    if !query_owner::kind_enabled(pool, actor.city, kind).await? {
        return Err(Error::bad_request(OFFER_INVALID_KIND).with_params(json!({ "kind": kind })));
    }
    let linked = input
        .property_id
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(str::to_string);
    let (property_id, features) = match linked {
        Some(property_id) => {
            if standalone_validators::create_has_features(&input) {
                return Err(Error::bad_request(OFFER_PROPERTY_FEATURES_INHERITED));
            }
            let property_id = linked_property(pool, actor, owner_id, kind, &property_id, "").await?;
            (Some(property_id), StandaloneFeatures::default())
        }
        None => {
            let features = standalone_validators::create(&input)?;
            standalone_catalog::ensure_catalog(pool, &features, kind, false).await?;
            (None, features)
        }
    };
    let title_en = validators::title("titleEn", &input.title_en, false)?;
    let title_fr = validators::title("titleFr", &input.title_fr, false)?;
    let description_en = validators::description("descriptionEn", &input.description_en)?;
    let description_fr = validators::description("descriptionFr", &input.description_fr)?;
    let price_cdf = if input.price.trim().is_empty() && !input.price_on_request {
        Some(0)
    } else {
        validators::price_value(&input.price, input.price_on_request)?
    };
    let area_sqm = validators::measure("areaSqm", input.area_sqm)?;
    let plot_area_sqm = validators::measure("plotAreaSqm", input.plot_area_sqm)?;
    let bedrooms = validators::count("bedrooms", input.bedrooms)?;
    let bathrooms = validators::count("bathrooms", input.bathrooms)?;
    let rooms = validators::count("rooms", input.rooms)?;
    let document_type = validators::document_type(input.document_type.as_deref())?;
    let offer_id = new_id("offer");
    let mut tx = pool.begin().await?;
    let issued = kernel::numbering::issue(&mut tx, NumberScope::Post, actor.city).await?;
    sqlx::query(
        r#"INSERT INTO offers (id, city_id, owner_id, property_id, offer_kind, status, title_en, title_fr,
           description_en, description_fr, price_cdf, price_on_request, price_period, area_sqm, plot_area_sqm, bedrooms, bathrooms, rooms, document_type,
           property_type, neighborhood, address_line, latitude, longitude, amenities, house_rules_en, house_rules_fr, pets_policy, smoking_policy, record_number)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14::float8, $15::float8, $16::smallint, $17::smallint, $18::smallint, $19,
           $20, $21, $22, $23::float8, $24::float8, $25, $26, $27, $28, $29, $30)"#,
    )
    .bind(&offer_id)
    .bind(actor.city.code())
    .bind(owner_id)
    .bind(property_id.as_deref())
    .bind(kind)
    .bind(DRAFT)
    .bind(&title_en)
    .bind(&title_fr)
    .bind(&description_en)
    .bind(&description_fr)
    .bind(price_cdf)
    .bind(input.price_on_request)
    .bind(validators::period_for(kind))
    .bind(area_sqm)
    .bind(plot_area_sqm)
    .bind(bedrooms)
    .bind(bathrooms)
    .bind(rooms)
    .bind(document_type.as_deref())
    .bind(features.property_type.as_deref())
    .bind(&features.neighborhood)
    .bind(&features.address_line)
    .bind(features.latitude())
    .bind(features.longitude())
    .bind(features.amenities_json())
    .bind(&features.house_rules_en)
    .bind(&features.house_rules_fr)
    .bind(features.pets_policy.as_deref())
    .bind(features.smoking_policy.as_deref())
    .bind(issued.value)
    .execute(&mut *tx)
    .await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.create",
            resource_type: "offer",
            resource_id: &offer_id,
            reason: None,
            change: json!({ "ownerId": owner_id, "propertyId": property_id, "offerKind": kind }),
        },
    )
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    outbox::enqueue(
        &mut tx,
        actor.city,
        "offer",
        &offer_id,
        "offer.created",
        events::offer_data(&offer_id, owner_id, owner_user, &title_en, &title_fr),
    )
    .await?;
    tx.commit().await?;
    let offer = query_owner::find_owned(pool, owner_id, &offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    Ok(with_cover(kernel, offer, actor.city).await)
}

pub(super) async fn linked_property(
    pool: &PgPool,
    actor: &Actor,
    owner_id: &str,
    kind: &str,
    property_id: &str,
    exclude_offer_id: &str,
) -> Result<String> {
    let property = query_owner::property(pool, property_id, actor.city)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_PROPERTY_NOT_FOUND))?;
    if property.owner_id != owner_id {
        return Err(Error::not_found(OFFER_PROPERTY_NOT_FOUND));
    }
    if let Some(error) = property_error(&property.status) {
        return Err(error);
    }
    if let Some(KindConflict {
        offer_id: blocking_id,
        offer_kind: blocking_kind,
        status,
    }) = kind_conflict::early_check(pool, &property.id, kind, exclude_offer_id).await?
    {
        return Err(Error::conflict(OFFER_KIND_CONFLICT).with_params(json!({
            "offerKind": kind,
            "blockingOfferId": blocking_id,
            "blockingOfferKind": blocking_kind,
            "blockingOfferStatus": status,
        })));
    }
    if !query_owner::kind_allowed_for_type(pool, property.property_type.as_deref(), kind).await? {
        return Err(Error::bad_request(OFFER_INVALID_KIND)
            .with_params(json!({ "kind": kind, "propertyType": property.property_type })));
    }
    Ok(property.id)
}
