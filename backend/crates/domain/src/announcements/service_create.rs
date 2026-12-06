use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::numbering::NumberScope;
use kernel::outbox;
use kernel::permissions::names::OFFERS_WRITE;
use serde_json::json;

use super::events;
use super::listing_content::ListingContent;
use super::listing_property::linked_property;
use super::listing_ready::{prepare, CheckContext};
use super::listing_rows::{replace_index, write_content, Target};
use super::messages::OFFER_NOT_FOUND;
use super::offer_inputs::CreateOfferInput;
use super::owner_view::OfferOwnerView;
use super::query_owner;
use super::service::with_cover;
use super::service_scope::owner_access;
use super::types::DRAFT;

pub async fn create(
    kernel: &Kernel,
    actor: &Actor,
    owner_id: &str,
    input: CreateOfferInput,
) -> Result<OfferOwnerView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    owner_access(pool, actor, owner_id, OFFERS_WRITE).await?;
    let content = ListingContent::from_create(&input)?;
    let seller_type = {
        let mut conn = pool.acquire().await?;
        query_owner::seller_type(&mut conn, owner_id).await?
    };
    let ctx = CheckContext { seller_type: &seller_type, photo_count: 0, publishing: false };
    let prepared = prepare(pool, actor.city, content, ctx).await?;
    let property_id = match input.property_id.as_deref().map(str::trim).filter(|value| !value.is_empty()) {
        Some(id) => Some(linked_property(pool, actor, owner_id, prepared.content.listing_type.as_deref(), id, "").await?),
        None => None,
    };
    let listing_id = new_id("offer");
    let mut tx = pool.begin().await?;
    let issued = kernel::numbering::issue(&mut tx, NumberScope::Post, actor.city).await?;
    sqlx::query(
        "INSERT INTO listings (id, city_id, owner_id, property_id, status, price_period, record_number, price_model, price_cdf, price_max_cdf, price_usd, price_max_usd, price_unit, category_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)",
    )
    .bind(&listing_id)
    .bind(actor.city.code())
    .bind(owner_id)
    .bind(property_id.as_deref())
    .bind(DRAFT)
    .bind(prepared.content.price.period.as_deref().unwrap_or("ONE_TIME"))
    .bind(issued.value)
    .bind(prepared.content.price.model.as_deref())
    .bind(prepared.content.price.cdf)
    .bind(prepared.content.price.max_cdf)
    .bind(prepared.content.price.usd)
    .bind(prepared.content.price.max_usd)
    .bind(prepared.content.price.unit.as_deref())
    .bind(prepared.content.category_id.as_deref())
    .execute(&mut *tx)
    .await?;
    write_content(
        &mut tx,
        Target::Listing,
        &listing_id,
        &prepared.content,
        Some(prepared.schema.rules.contact_mode.as_str()),
    )
    .await?;
    replace_index(&mut tx, &listing_id).await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "offer.create",
            resource_type: "offer",
            resource_id: &listing_id,
            reason: None,
            change: json!({
                "ownerId": owner_id,
                "propertyId": property_id,
                "categoryId": prepared.content.category_id,
                "listingType": prepared.content.listing_type,
            }),
        },
    )
    .await?;
    let [title_en, title_fr, _, _] = prepared.content.mirror();
    let owner_user = events::owner_user(&mut tx, owner_id).await?;
    outbox::enqueue(
        &mut tx,
        actor.city,
        "offer",
        &listing_id,
        "offer.created",
        events::offer_data(&listing_id, owner_id, owner_user, &title_en, &title_fr),
    )
    .await?;
    tx.commit().await?;
    let offer = query_owner::find_owned(pool, owner_id, &listing_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    Ok(with_cover(kernel, offer, actor.city).await)
}
