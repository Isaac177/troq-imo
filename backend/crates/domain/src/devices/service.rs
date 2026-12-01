use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use serde_json::Value;

use super::messages::{DEVICE_FAVORITES_FULL, DEVICE_NOT_FOUND, DEVICE_OFFER_NOT_FOUND};
use super::queries::{self, Added};
use super::types::{DeviceOfferRef, DeviceView, FavoriteState, LinkState, PreferencesInput, RegisterDeviceInput, ViewRecorded};
use super::validators;

fn view(row: super::types::DeviceRow, created: bool) -> DeviceView {
    DeviceView { linked: row.user_id.is_some(), device_id: row.id, platform: row.platform, preferences: row.preferences, created }
}

async fn existing(kernel: &Kernel, device_id: &str) -> Result<()> {
    validators::checked_id(device_id)?;
    queries::find(kernel.db.pool(), device_id)
        .await?
        .map(|_| ())
        .ok_or_else(|| Error::not_found(DEVICE_NOT_FOUND))
}

pub async fn register(kernel: &Kernel, city: City, input: RegisterDeviceInput) -> Result<DeviceView> {
    let device = validators::register(input)?;
    let pool = kernel.db.pool();
    let touched = match device.id.as_deref() {
        Some(id) => queries::touch(pool, id, &device, city.code()).await?,
        None => None,
    };
    let (row, created) = match touched {
        Some(row) => (row, false),
        None => (queries::insert(pool, &new_id("dev"), &device, city.code()).await?, true),
    };
    if let Some(token) = device.push_token.as_deref() {
        queries::set_push_token(pool, &row.id, token).await?;
    }
    Ok(view(row, created))
}

pub async fn set_preferences(kernel: &Kernel, device_id: &str, input: PreferencesInput) -> Result<DeviceView> {
    existing(kernel, device_id).await?;
    let preferences = validators::preferences(input.preferences)?;
    let merged: Value = queries::merge_preferences(kernel.db.pool(), device_id, &preferences).await?;
    let row = queries::find(kernel.db.pool(), device_id).await?.ok_or_else(|| Error::not_found(DEVICE_NOT_FOUND))?;
    Ok(view(super::types::DeviceRow { preferences: merged, ..row }, false))
}

pub async fn add_favorite(kernel: &Kernel, device_id: &str, offer_id: &str) -> Result<FavoriteState> {
    existing(kernel, device_id).await?;
    let pool = kernel.db.pool();
    if !queries::offer_exists(pool, offer_id).await? {
        return Err(Error::not_found(DEVICE_OFFER_NOT_FOUND));
    }
    if matches!(queries::add_favorite(pool, device_id, offer_id).await?, Added::Full) {
        return Err(Error::bad_request(DEVICE_FAVORITES_FULL));
    }
    Ok(FavoriteState { offer_id: offer_id.to_string(), favorite: true, count: queries::favorite_count(pool, device_id).await? })
}

pub async fn remove_favorite(kernel: &Kernel, device_id: &str, offer_id: &str) -> Result<FavoriteState> {
    existing(kernel, device_id).await?;
    let pool = kernel.db.pool();
    queries::remove_favorite(pool, device_id, offer_id).await?;
    Ok(FavoriteState { offer_id: offer_id.to_string(), favorite: false, count: queries::favorite_count(pool, device_id).await? })
}

pub async fn favorites(kernel: &Kernel, device_id: &str, page: PageRequest) -> Result<Page<DeviceOfferRef>> {
    existing(kernel, device_id).await?;
    let pool = kernel.db.pool();
    let total = queries::favorite_count(pool, device_id).await?;
    let items = queries::list_favorites(pool, device_id, page.limit(), page.offset()).await?;
    Ok(Page::new(items, total, page))
}

pub async fn record_view(kernel: &Kernel, device_id: &str, offer_id: &str) -> Result<ViewRecorded> {
    existing(kernel, device_id).await?;
    let pool = kernel.db.pool();
    if !queries::offer_exists(pool, offer_id).await? {
        return Err(Error::not_found(DEVICE_OFFER_NOT_FOUND));
    }
    Ok(ViewRecorded { offer_id: offer_id.to_string(), view_count: queries::record_view(pool, device_id, offer_id).await? })
}

pub async fn watched(kernel: &Kernel, device_id: &str, page: PageRequest) -> Result<Page<DeviceOfferRef>> {
    existing(kernel, device_id).await?;
    let pool = kernel.db.pool();
    let total = queries::view_count(pool, device_id).await?;
    let items = queries::list_views(pool, device_id, page.limit(), page.offset()).await?;
    Ok(Page::new(items, total, page))
}

pub async fn link(kernel: &Kernel, device_id: &str, user_id: &str) -> Result<LinkState> {
    validators::checked_id(device_id)?;
    if !queries::link(kernel.db.pool(), device_id, user_id).await? {
        return Err(Error::not_found(DEVICE_NOT_FOUND));
    }
    Ok(LinkState { device_id: device_id.to_string(), linked: true })
}

pub async fn unlink(kernel: &Kernel, device_id: &str, user_id: &str) -> Result<LinkState> {
    validators::checked_id(device_id)?;
    queries::unlink(kernel.db.pool(), device_id, user_id).await?;
    Ok(LinkState { device_id: device_id.to_string(), linked: false })
}
