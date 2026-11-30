use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::outbox;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{OFFERS_READ, OFFERS_WRITE};
use serde_json::json;

use super::events;
use super::kind_conflict::{self, KindConflict};
use super::media_service;
use super::messages::{
    OFFER_INVALID_KIND, OFFER_KIND_CONFLICT, OFFER_NOT_FOUND, OFFER_PROPERTY_NOT_FOUND,
};
use super::owner_view::{OfferOwnerRow, OfferOwnerView};
use super::query_owner;
use super::readiness::property_error;
use super::service_scope::{owned_offer, owner_access};
use super::types::{CreateOfferInput, OwnerOfferQuery, DRAFT};
use super::validators;

pub async fn owner_list(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    query: OwnerOfferQuery,
    page: PageRequest,
) -> Result<Page<OfferOwnerView>> {
    validators::optional_status(query.status.as_deref()).map(|_| ())?;
    validators::optional_kind(query.offer_kind.as_deref()).map(|_| ())?;
    owner_access(kernel.db.pool(), actor, owner_id, OFFERS_READ).await?;
    let (rows, total) =
        query_owner::list(kernel.db.pool(), actor.city, owner_id, &query, page).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let mut covers = media_service::cover_urls(kernel, actor.city, &ids).await;
    let items = rows
        .into_iter()
        .map(|row| {
            let id = row.id.clone();
            let mut view = row.into_view();
            view.cover_photo_url = covers.remove(&id);
            view
        })
        .collect();
    Ok(Page::new(items, total, page))
}

pub async fn owner_detail(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
) -> Result<OfferOwnerView> {
    let offer = owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    Ok(with_cover(kernel, offer, actor.city).await)
}

pub async fn kind_availability(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    property_id: &str,
) -> Result<Vec<kind_conflict::KindAvailability>> {
    let pool = kernel.db.pool();
    owner_access(pool, actor, owner_id, OFFERS_READ).await?;
    let property = query_owner::property(pool, property_id, actor.city)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_PROPERTY_NOT_FOUND))?;
    if property.owner_id != owner_id {
        return Err(Error::not_found(OFFER_PROPERTY_NOT_FOUND));
    }
    kind_conflict::availability(
        pool,
        actor.city,
        owner_id,
        property_id,
        PageRequest::default(),
    )
    .await
}

pub(super) async fn with_cover(
    kernel: &Kernel,
    offer: OfferOwnerRow,
    city: City,
) -> OfferOwnerView {
    let mut view = offer.into_view();
    let ids = vec![view.id.clone()];
    let mut covers = media_service::cover_urls(kernel, city, &ids).await;
    view.cover_photo_url = covers.remove(&view.id);
    view
}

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
    let property = query_owner::property(pool, &input.property_id, actor.city)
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
    }) = kind_conflict::early_check(pool, &property.id, kind, "").await?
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
    let title_en = validators::title("titleEn", &input.title_en, false)?;
    let title_fr = validators::title("titleFr", &input.title_fr, false)?;
    let description_en = validators::description("descriptionEn", &input.description_en)?;
    let description_fr = validators::description("descriptionFr", &input.description_fr)?;
    let price_cdf = validators::price_value(&input.price, input.price_on_request)?;
    let area_sqm = validators::measure("areaSqm", input.area_sqm)?.or(property.area_sqm);
    let plot_area_sqm =
        validators::measure("plotAreaSqm", input.plot_area_sqm)?.or(property.plot_area_sqm);
    let bedrooms = validators::count("bedrooms", input.bedrooms)?.or(property.bedrooms);
    let bathrooms = validators::count("bathrooms", input.bathrooms)?.or(property.bathrooms);
    let rooms = validators::count("rooms", input.rooms)?.or(property.rooms);
    let document_type =
        validators::document_type(input.document_type.as_deref())?.or(property.document_type);
    let offer_id = new_id("offer");
    let mut tx = pool.begin().await?;
    sqlx::query(
        r#"INSERT INTO offers (id, city_id, owner_id, property_id, offer_kind, status, title_en, title_fr,
           description_en, description_fr, price_cdf, price_on_request, price_period, area_sqm, plot_area_sqm, bedrooms, bathrooms, rooms, document_type)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14::float8, $15::float8, $16::smallint, $17::smallint, $18::smallint, $19)"#,
    )
    .bind(&offer_id)
    .bind(actor.city.code())
    .bind(owner_id)
    .bind(&property.id)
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
            change: json!({ "ownerId": owner_id, "propertyId": property.id, "offerKind": kind }),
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

pub use super::service_update::update;
