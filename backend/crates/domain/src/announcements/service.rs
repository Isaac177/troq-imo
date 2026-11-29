use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use sqlx::{Postgres, Transaction};
use kernel::outbox;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{OFFERS_READ, OFFERS_WRITE};
use serde_json::json;

use super::events;
use super::media_service;
use super::messages::{OFFER_INVALID_KIND, OFFER_NOT_FOUND, OFFER_PROPERTY_NOT_FOUND};
use super::owner_view::{OfferOwnerRow, OfferOwnerView};
use super::query_owner;
use super::readiness::property_error;
use super::service_scope::{ensure_editable, ensure_version, locked_offer, owned_offer, owner_access};
use super::types::{CreateOfferInput, OwnerOfferQuery, UpdateOfferInput, DRAFT, PAUSED, PENDING};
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
    let (rows, total) = query_owner::list(kernel.db.pool(), actor.city, owner_id, &query, page).await?;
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

pub async fn owner_detail(kernel: &Kernel, actor: &Actor, owner_id: &str, offer_id: &str) -> Result<OfferOwnerView> {
    let offer = owned_offer(kernel.db.pool(), actor, owner_id, offer_id, OFFERS_READ).await?;
    Ok(with_cover(kernel, offer, actor.city).await)
}

async fn with_cover(kernel: &Kernel, offer: OfferOwnerRow, city: City) -> OfferOwnerView {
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
    if !query_owner::kind_allowed_for_type(pool, property.property_type.as_deref(), kind).await? {
        return Err(Error::bad_request(OFFER_INVALID_KIND)
            .with_params(json!({ "kind": kind, "propertyType": property.property_type })));
    }
    let title_en = validators::title("titleEn", &input.title_en, false)?;
    let title_fr = validators::title("titleFr", &input.title_fr, false)?;
    let description_en = validators::description("descriptionEn", &input.description_en)?;
    let description_fr = validators::description("descriptionFr", &input.description_fr)?;
    let price_cdf = validators::price(&input.price)?;
    let area_sqm = validators::measure("areaSqm", input.area_sqm)?.or(property.area_sqm);
    let plot_area_sqm = validators::measure("plotAreaSqm", input.plot_area_sqm)?.or(property.plot_area_sqm);
    let bedrooms = validators::count("bedrooms", input.bedrooms)?.or(property.bedrooms);
    let bathrooms = validators::count("bathrooms", input.bathrooms)?.or(property.bathrooms);
    let rooms = validators::count("rooms", input.rooms)?.or(property.rooms);
    let document_type = validators::document_type(input.document_type.as_deref())?.or(property.document_type);
    let offer_id = new_id("offer");
    let mut tx = pool.begin().await?;
    sqlx::query(
        r#"INSERT INTO offers (id, city_id, owner_id, property_id, offer_kind, status, title_en, title_fr,
           description_en, description_fr, price_cdf, price_period, area_sqm, plot_area_sqm, bedrooms, bathrooms, rooms, document_type)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::float8, $14::float8, $15::smallint, $16::smallint, $17::smallint, $18)"#,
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
    .bind(validators::period_for(kind))
    .bind(area_sqm)
    .bind(plot_area_sqm)
    .bind(bedrooms)
    .bind(bathrooms)
    .bind(rooms)
    .bind(document_type.as_deref())
    .execute(&mut *tx)
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.create",
        resource_type: "offer",
        resource_id: &offer_id,
        reason: None,
        change: json!({ "ownerId": owner_id, "propertyId": property.id, "offerKind": kind }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    outbox::enqueue(&mut tx, actor.city, "offer", &offer_id, "offer.created",
        events::offer_data(&offer_id, owner_id, owner_user, &title_en, &title_fr)).await?;
    tx.commit().await?;
    let offer = query_owner::find_owned(pool, owner_id, &offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    Ok(with_cover(kernel, offer, actor.city).await)
}

pub async fn update(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    offer_id: &str,
    input: UpdateOfferInput,
) -> Result<OfferOwnerView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let changes = (
        input.title_en.as_deref().map(|value| validators::title("titleEn", value, false)).transpose()?,
        input.title_fr.as_deref().map(|value| validators::title("titleFr", value, false)).transpose()?,
        input.description_en.as_deref().map(|value| validators::description("descriptionEn", value)).transpose()?,
        input.description_fr.as_deref().map(|value| validators::description("descriptionFr", value)).transpose()?,
        input.price.as_deref().map(validators::price).transpose()?,
        validators::measure("areaSqm", input.area_sqm)?,
        validators::measure("plotAreaSqm", input.plot_area_sqm)?,
        validators::count("bedrooms", input.bedrooms)?,
        validators::count("bathrooms", input.bathrooms)?,
        validators::count("rooms", input.rooms)?,
    );
    let document_type = validators::document_type(input.document_type.as_deref())?;
    let document_provided = input.document_type.is_some();
    super::clear_fields::validate(&input.clear_fields)?;
    let mut tx = pool.begin().await?;
    let offer = locked_offer(&mut tx, actor, owner_id, offer_id, OFFERS_WRITE).await?;
    ensure_editable(&offer)?;
    ensure_version(offer.version, input.expected_version)?;
    let moves_to_review = offer.status == PAUSED;
    let title_en = changes.0.clone().unwrap_or_else(|| offer.title_en.clone());
    let title_fr = changes.1.clone().unwrap_or_else(|| offer.title_fr.clone());
    sqlx::query(
        r#"UPDATE offers SET title_en = COALESCE($2, title_en), title_fr = COALESCE($3, title_fr),
           description_en = COALESCE($4, description_en), description_fr = COALESCE($5, description_fr),
           price_cdf = COALESCE($6, price_cdf),
           area_sqm = CASE WHEN 'areaSqm' = ANY($15) THEN NULL ELSE COALESCE($7::float8, area_sqm::float8) END,
           plot_area_sqm = CASE WHEN 'plotAreaSqm' = ANY($15) THEN NULL ELSE COALESCE($8::float8, plot_area_sqm::float8) END,
           bedrooms = CASE WHEN 'bedrooms' = ANY($15) THEN NULL ELSE COALESCE($9::smallint, bedrooms) END,
           bathrooms = CASE WHEN 'bathrooms' = ANY($15) THEN NULL ELSE COALESCE($10::smallint, bathrooms) END,
           rooms = CASE WHEN 'rooms' = ANY($15) THEN NULL ELSE COALESCE($11::smallint, rooms) END,
           document_type = CASE WHEN 'documentType' = ANY($15) THEN NULL WHEN $12 THEN $13 ELSE document_type END,
           status = CASE WHEN $14 THEN 'PENDING' ELSE status END,
           paused_at = CASE WHEN $14 THEN NULL ELSE paused_at END,
           moderation_reason_code = CASE WHEN $14 THEN NULL ELSE moderation_reason_code END,
           moderation_guidance = CASE WHEN $14 THEN NULL ELSE moderation_guidance END,
           version = version + 1, updated_at = now() WHERE id = $1"#,
    )
    .bind(offer_id)
    .bind(changes.0.as_deref())
    .bind(changes.1.as_deref())
    .bind(changes.2.as_deref())
    .bind(changes.3.as_deref())
    .bind(changes.4)
    .bind(changes.5)
    .bind(changes.6)
    .bind(changes.7)
    .bind(changes.8)
    .bind(changes.9)
    .bind(document_provided)
    .bind(document_type.as_deref())
    .bind(moves_to_review)
    .bind(&input.clear_fields)
    .execute(&mut *tx)
    .await?;
    if moves_to_review {
        ensure_updated_ready(&mut tx, offer_id, actor.city).await?;
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "offer.update",
        resource_type: "offer",
        resource_id: offer_id,
        reason: None,
        change: json!({
            "fromVersion": offer.version,
            "fromStatus": offer.status,
            "toStatus": if moves_to_review { PENDING } else { offer.status.as_str() },
        }),
    })
    .await?;
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    let event = if moves_to_review { "offer.submitted" } else { "offer.updated" };
    outbox::enqueue(&mut tx, actor.city, "offer", offer_id, event,
        events::offer_data(offer_id, owner_id, owner_user, &title_en, &title_fr)).await?;
    tx.commit().await?;
    let offer = query_owner::find_owned(pool, owner_id, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    Ok(with_cover(kernel, offer, actor.city).await)
}


pub(super) async fn ensure_updated_ready(
    tx: &mut Transaction<'_, Postgres>,
    offer_id: &str,
    city: City,
) -> Result<()> {
    let updated = query_owner::lock(tx, offer_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    super::readiness::ensure_offer_ready(tx, &updated, city).await
}
