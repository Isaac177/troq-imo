use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};

use serde_json::json;

use super::messages::{OFFER_WHATSAPP_MISSING, SELLER_NOT_FOUND};
use crate::profile_images;
use super::owner_view::OfferWhatsappView;
use super::seller_query;
use super::seller_view::{FollowState, SellerProfile};

pub async fn profile(kernel: &Kernel, city: City, owner_id: &str) -> Result<SellerProfile> {
    let row = seller_query::profile(kernel.db.pool(), city, owner_id)
        .await?
        .ok_or_else(|| Error::not_found(SELLER_NOT_FOUND))?;
    Ok(with_logo(kernel, row).await)
}

async fn with_logo(kernel: &Kernel, row: super::seller_view::SellerRow) -> SellerProfile {
    let key = row.logo_key.clone();
    let mut profile = SellerProfile::from(row);
    profile.logo_url = profile_images::url(&kernel.storage, key.as_deref()).await;
    profile
}

async fn ensure_seller(kernel: &Kernel, city: City, owner_id: &str) -> Result<()> {
    seller_query::profile(kernel.db.pool(), city, owner_id)
        .await?
        .map(|_| ())
        .ok_or_else(|| Error::not_found(SELLER_NOT_FOUND))
}

pub async fn follow_state(kernel: &Kernel, city: City, user_id: &str, owner_id: &str) -> Result<FollowState> {
    ensure_seller(kernel, city, owner_id).await?;
    let pool = kernel.db.pool();
    Ok(FollowState {
        following: seller_query::is_following(pool, user_id, owner_id).await?,
        followers: seller_query::follower_count(pool, owner_id).await?,
    })
}

pub async fn set_follow(kernel: &Kernel, city: City, user_id: &str, owner_id: &str, follow: bool) -> Result<FollowState> {
    ensure_seller(kernel, city, owner_id).await?;
    let pool = kernel.db.pool();
    if follow {
        seller_query::add_follow(pool, user_id, owner_id).await?;
    } else {
        seller_query::remove_follow(pool, user_id, owner_id).await?;
    }
    Ok(FollowState {
        following: follow,
        followers: seller_query::follower_count(pool, owner_id).await?,
    })
}

pub async fn reveal_contact(kernel: &Kernel, actor: &Actor, owner_id: &str) -> Result<OfferWhatsappView> {
    actor.ensure_writable()?;
    ensure_seller(kernel, actor.city, owner_id).await?;
    let whatsapp = seller_query::whatsapp(kernel.db.pool(), owner_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_WHATSAPP_MISSING))?;
    let mut tx = kernel.db.pool().begin().await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "seller.contact_revealed",
            resource_type: "owner",
            resource_id: owner_id,
            reason: None,
            change: json!({}),
        },
    )
    .await?;
    tx.commit().await?;
    Ok(OfferWhatsappView { whatsapp_number: whatsapp })
}

pub async fn following(kernel: &Kernel, user_id: &str, page: PageRequest) -> Result<Page<SellerProfile>> {
    let (rows, total) = seller_query::following(kernel.db.pool(), user_id, page).await?;
    let mut items = Vec::with_capacity(rows.len());
    for row in rows {
        items.push(with_logo(kernel, row).await);
    }
    Ok(Page::new(items, total, page))
}
