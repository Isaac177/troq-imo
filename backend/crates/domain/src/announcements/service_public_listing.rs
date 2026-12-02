use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::numbering::{format_for_city_code, NumberScope};
use kernel::paging::{Page, PageRequest};
use kernel::Money;

use super::contact_mask::mask_number;
use super::media_public;
use super::media_service;
use super::messages::{OFFER_INVALID_FIELD, OFFER_NOT_FOUND};
use super::owner_view::{PriceView, TranslationView};
use super::public_listing_build::{build_attributes, pick_text, public_location};
use super::public_listing_view::{
    BreadcrumbView, PublicCategoryView, PublicListingDetail, PublicListingItem, PublicRegionRef, SellerBadgeView,
};
use super::query_public;
use super::query_public_listing::{self, ListFilters, ListSort, PublicListingRow};
use super::types::{cdf_optional, ListingListQuery};
use super::validators::{clean_search, optional_listing_type};
use crate::catalog::load_unchecked;

fn field_error(field: &str) -> Error {
    Error::bad_request(OFFER_INVALID_FIELD).with_params(serde_json::json!({ "field": field, "reason": "invalid" }))
}

fn price_bound(field: &str, value: Option<&str>) -> Result<Option<i64>> {
    match value.map(str::trim).filter(|text| !text.is_empty()) {
        None => Ok(None),
        Some(text) => Money::parse(text).map(|money| Some(money.minor())).map_err(|_| field_error(field)),
    }
}

pub fn sort_of(value: Option<&str>) -> Result<ListSort> {
    match value.map(str::trim).filter(|text| !text.is_empty()) {
        None | Some("newest") => Ok(ListSort::Newest),
        Some("price_asc") => Ok(ListSort::PriceAsc),
        Some("price_desc") => Ok(ListSort::PriceDesc),
        Some(_) => Err(field_error("sort")),
    }
}

fn filters_of(query: &ListingListQuery) -> Result<ListFilters> {
    optional_listing_type(query.listing_type.as_deref())?;
    let seller = query.seller.as_deref().map(str::trim).filter(|text| !text.is_empty()).map(str::to_ascii_uppercase);
    if let Some(kind) = seller.as_deref() {
        if !matches!(kind, "INDIVIDUAL" | "BUSINESS") {
            return Err(field_error("seller"));
        }
    }
    let clean = |value: &Option<String>| value.as_deref().map(str::trim).filter(|text| !text.is_empty()).map(str::to_string);
    Ok(ListFilters {
        category: clean(&query.category),
        listing_type: clean(&query.listing_type),
        region: clean(&query.region),
        seller,
        search: clean_search(query.q.as_deref()).map(str::to_string),
        price_min: price_bound("price_min", query.price_min.as_deref())?,
        price_max: price_bound("price_max", query.price_max.as_deref())?,
        sort: sort_of(query.sort.as_deref())?,
    })
}

fn price_of(row: &PublicListingRow) -> PriceView {
    PriceView {
        model: row.price_model.clone(),
        cdf: cdf_optional(row.price_cdf),
        max_cdf: cdf_optional(row.price_max_cdf),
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

pub async fn list(
    kernel: &Kernel,
    city: City,
    query: ListingListQuery,
    page: PageRequest,
    lang: &str,
) -> Result<Page<PublicListingItem>> {
    let filters = filters_of(&query)?;
    let (rows, total) = query_public_listing::list(kernel.db.pool(), city, &filters, page).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let mut covers = media_service::cover_urls(kernel, city, &ids).await;
    let items = rows
        .into_iter()
        .map(|row| {
            let translations: Vec<TranslationView> = serde_json::from_value(row.translations.clone()).unwrap_or_default();
            let text = pick_text(&translations, row.source_locale.as_deref(), lang, (&row.title_en, &row.title_fr));
            PublicListingItem {
                record_number: record_number(&row),
                price: price_of(&row),
                region: region_of(&row, lang),
                cover_photo_url: covers.remove(&row.id),
                title: text.title,
                language: text.language,
                id: row.id,
                category_id: row.category_id,
                category_path: row.category_path,
                listing_type: row.listing_type,
                city: row.city_id,
                seller_type: row.seller_type,
                published_at: row.published_at,
            }
        })
        .collect();
    Ok(Page::new(items, total, page))
}

pub async fn detail(kernel: &Kernel, city: City, listing_id: &str, lang: &str) -> Result<PublicListingDetail> {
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
    let contact_mask = query_public::owner_whatsapp(pool, listing_id).await?.and_then(|number| mask_number(&number));
    Ok(PublicListingDetail {
        record_number: record_number(&row),
        price: price_of(&row),
        region: region_of(&row, lang),
        location: public_location(row.latitude, row.longitude, row.location_precision.as_deref()),
        translations_available: translations.iter().map(|item| item.locale.clone()).collect(),
        category: PublicCategoryView {
            id: row.category_id.clone(),
            path: row.category_path.clone(),
            name: name_of(names),
            breadcrumb,
        },
        seller: SellerBadgeView { seller_type: row.seller_type, display_name: row.seller_name, since: row.seller_since },
        title: text.title,
        description: text.description,
        language: text.language,
        translated_from: text.translated_from,
        listing_type: row.listing_type,
        city: row.city_id,
        location_precision: row.location_precision,
        photos,
        groups,
        attributes,
        contact_mode: row.contact_mode,
        contact_mask,
        status: row.status,
        published_at: row.published_at,
        expires_at: row.expires_at,
        id: row.id,
    })
}
