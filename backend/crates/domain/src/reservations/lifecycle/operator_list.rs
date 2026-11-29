use kernel::auth::Actor;
use kernel::permissions::names::{ANALYTICS_EXPORT, RESERVATIONS_READ};
use kernel::{Error, Kernel, Page, Result};
use kernel::error::codes::MALFORMED_REQUEST;

use super::access::hide_membership;
use super::operator_queries::{self, ListFilter};
use super::operator_view::build;
use super::state::ensure_known;
use super::types::{OperatorReservationQuery, OperatorReservationView, OperatorSummaryQuery, OperatorReservationCounts};
use crate::reservations::codes::{OWNER_NOT_FOUND, OWNER_REQUIRED, RESERVATION_NOT_FOUND};
use crate::reservations::links::properties::{covers_for_unit_types, unit_type_summary};
use crate::reservations::support::paging;

pub async fn list_operator_reservations(kernel: &Kernel, actor: &Actor, query: OperatorReservationQuery) -> Result<Page<OperatorReservationView>> {
    list_scoped(kernel, actor, query, RESERVATIONS_READ).await
}

pub async fn export_operator_reservations(kernel: &Kernel, actor: &Actor, query: OperatorReservationQuery) -> Result<Page<OperatorReservationView>> {
    list_scoped(kernel, actor, query, ANALYTICS_EXPORT).await
}

async fn list_scoped(kernel: &Kernel, actor: &Actor, query: OperatorReservationQuery, permission: &str) -> Result<Page<OperatorReservationView>> {
    actor.require(permission)?;
    if query.check_in_from.zip(query.check_in_to).is_some_and(|(from, to)| from > to) {
        return Err(Error::bad_request(MALFORMED_REQUEST));
    }
    if query.owner_id.trim().is_empty() {
        return Err(Error::bad_request(OWNER_REQUIRED));
    }
    if let Some(state) = query.state.as_deref() {
        ensure_known(state)?;
    }
    if !actor.access.is_member_of(&query.owner_id) {
        return Err(Error::not_found(OWNER_NOT_FOUND));
    }
    actor.require_scoped(permission, Some(query.owner_id.as_str()), query.property_id.as_deref())?;
    let page = paging(query.page, query.page_size)?;
    let search = query.search.as_deref().map(str::trim).filter(|value| !value.is_empty());
    let pool = kernel.db.pool();
    let filter = ListFilter {
        city: actor.city,
        owner_id: &query.owner_id,
        property_id: query.property_id.as_deref(),
        state: query.state.as_deref(),
        search,
        check_in_from: query.check_in_from,
        check_in_to: query.check_in_to,
    };
    let (rows, total) = operator_queries::list(pool, &filter, page).await?;
    let french = query.locale.as_deref() == Some("fr");
    let mut items = rows.into_iter().map(|row| build(actor, row, french)).collect::<Result<Vec<_>>>()?;
    attach_covers(kernel, &mut items).await?;
    Ok(Page::new(items, total, page))
}

pub async fn summary(kernel: &Kernel, actor: &Actor, query: OperatorSummaryQuery) -> Result<OperatorReservationCounts> {
    actor.require(RESERVATIONS_READ)?;
    if query.check_in_from.zip(query.check_in_to).is_some_and(|(from, to)| from > to) {
        return Err(Error::bad_request(MALFORMED_REQUEST));
    }
    if query.owner_id.trim().is_empty() {
        return Err(Error::bad_request(OWNER_REQUIRED));
    }
    if !actor.access.is_member_of(&query.owner_id) {
        return Err(Error::not_found(OWNER_NOT_FOUND));
    }
    actor.require_scoped(RESERVATIONS_READ, Some(query.owner_id.as_str()), query.property_id.as_deref())?;
    let filter = ListFilter {
        city: actor.city,
        owner_id: &query.owner_id,
        property_id: query.property_id.as_deref(),
        state: None,
        search: query.search.as_deref().map(str::trim).filter(|value| !value.is_empty()),
        check_in_from: query.check_in_from,
        check_in_to: query.check_in_to,
    };
    operator_queries::counts(kernel.db.pool(), &filter).await
}

pub async fn get_operator_reservation(kernel: &Kernel, actor: &Actor, reservation_id: &str, locale: Option<&str>) -> Result<OperatorReservationView> {    actor.require(RESERVATIONS_READ)?;
    let pool = kernel.db.pool();
    let row = operator_queries::find(pool, actor.city, reservation_id)
        .await?
        .ok_or_else(|| Error::not_found(RESERVATION_NOT_FOUND))?;
    actor
        .ensure_owner_scope(RESERVATIONS_READ, &row.operator_id, &row.property_id)
        .map_err(hide_membership)?;
    let mut item = build(actor, row, locale == Some("fr"))?;
    let summary = unit_type_summary(kernel, &item.unit_type_id).await?;
    item.unit_type_cover_url = summary
        .as_ref()
        .and_then(|summary| summary.images.first())
        .map(|image| image.url.clone());
    item.unit_type = summary;
    Ok(item)
}

async fn attach_covers(kernel: &Kernel, items: &mut [OperatorReservationView]) -> Result<()> {
    let mut ids: Vec<String> = items.iter().map(|item| item.unit_type_id.clone()).collect();
    ids.sort();
    ids.dedup();
    let covers = covers_for_unit_types(kernel, &ids).await?;
    for item in items.iter_mut() {
        item.unit_type_cover_url = covers.get(&item.unit_type_id).cloned();
    }
    Ok(())
}
