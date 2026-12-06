use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::numbering::{format_for_city_code, NumberScope};

use super::contact_mask::mask_number;
use super::media_public;
use super::messages::OFFER_NOT_FOUND;
use super::owner_view::{PriceView, TranslationView};
use super::public_listing_build::{build_attributes, pick_text, public_location};
use super::public_listing_view::{
    BreadcrumbView, PublicCategoryView, PublicListingDetail, PublicRegionRef, SellerBadgeView,
};
use super::query_public;
use super::query_public_listing::{self, PublicListingRow};
use super::types::cdf_optional;
use crate::catalog::load_unchecked;

fn price_of(row: &PublicListingRow) -> PriceView {
    PriceView {
        model: row.price_model.clone(),
        cdf: cdf_optional(row.price_cdf),
        max_cdf: cdf_optional(row.price_max_cdf),
        usd: cdf_optional(row.price_usd),
        max_usd: cdf_optional(row.price_max_usd),
        period: row.price_period.clone(),
        unit: row.price_unit.clone(),
    }
}

fn region_of(row: &PublicListingRow, lang: &str) -> Option<PublicRegionRef> {
    let id = row.region_id.clone()?;
    let name = if lang == "fr" { row.region_name_fr.clone().or_else(|| row.region_name_en.clone()) } else { row.region_name_en.clone().or_else(|| row.region_name_fr.clone()) };
    Some(PublicRegionRef { id, name: name.unwrap_or_default() })
}

fn record_number(row: &PublicListingRow) -> String {
    format_for_city_code(NumberScope::Post, &row.city_id, row.record_number).unwrap_or_default()
}

pub async fn detail(kernel: &Kernel, city: City, listing_id: &str, lang: &str, viewer: Option<&Actor>) -> Result<PublicListingDetail> {
    let pool = kernel.db.pool();
    let row = query_public_listing::detail(pool, city, listing_id)
        .await?
        .ok_or_else(|| Error::not_found(OFFER_NOT_FOUND))?;
    let schema = load_unchecked(pool, &row.category_id).await?;
    let translations: Vec<TranslationView> = serde_json::from_value(row.translations.clone()).unwrap_or_default();
    let mirror = if row.source_locale.as_deref() == Some("fr") {
        (row.title_fr.as_str(), row.description_fr.as_str())
    } else {
        (row.title_en.as_str(), row.description_en.as_str())
    };
    let text = pick_text(&translations, row.source_locale.as_deref(), lang, mirror);
    let attributes = row.attributes.as_object().cloned().unwrap_or_default();
    let (groups, attributes) = build_attributes(&schema, &attributes, &text.language);
    let names = &schema.category.names;
    let name_of = |names: &std::collections::HashMap<String, String>| {
        names.get(lang).or_else(|| names.get("en")).or_else(|| names.values().next()).cloned().unwrap_or_default()
    };
    let breadcrumb = schema
        .category
        .breadcrumb
        .iter()
        .map(|crumb| BreadcrumbView { id: crumb.id.clone(), slug: crumb.slug.clone(), name: name_of(&crumb.names) })
        .collect();
    let photos = media_public::photo_views(&kernel.storage, query_public::photos(pool, listing_id).await?, lang).await;
    let resume_access = match (row.listing_type.as_deref(), viewer) {
        (Some("RESUME"), Some(actor)) => Some(crate::applications::viewer_access(kernel, actor, listing_id).await?),
        (Some("RESUME"), None) => Some(crate::applications::ResumeAccess { contact: false, cv: false }),
        _ => None,
    };
    let contact_open = resume_access.map_or(true, |access| access.contact);
    let contact_mask = if contact_open && !row.hide_phone {
        query_public::owner_whatsapp(pool, listing_id).await?.and_then(|number| mask_number(&number))
    } else {
        None
    };
    Ok(PublicListingDetail {
        record_number: record_number(&row),
        price: price_of(&row),
        region: region_of(&row, lang),
        location: if row.hide_address { None } else { public_location(row.latitude, row.longitude, row.location_precision.as_deref()) },
        address_hidden: row.hide_address,
        phone_hidden: row.hide_phone,
        translations_available: translations.iter().map(|item| item.locale.clone()).collect(),
        category: PublicCategoryView {
            id: row.category_id.clone(),
            path: row.category_path.clone(),
            name: name_of(names),
            breadcrumb,
        },
        seller: SellerBadgeView { id: row.seller_id, seller_type: row.seller_type, display_name: row.seller_name, since: row.seller_since },
        title: text.title,
        description: text.description,
        language: text.language,
        translated_from: text.translated_from,
        listing_type: row.listing_type,
        city: row.city_id,
        location_precision: if row.hide_address { None } else { row.location_precision },
        photos,
        groups,
        attributes,
        contact_mode: row.contact_mode,
        contact_mask,
        resume_access,
        status: row.status,
        published_at: row.published_at,
        expires_at: row.expires_at,
        id: row.id,
    })
}
