use futures::future::try_join_all;
use kernel::city::City;
use kernel::error::Result;
use kernel::kernel::Kernel;

use super::super::query_public::amenities as amenity_details;
use super::super::types::PublicOfferQuery;
use super::dimension::{self as col, Dim, FLAG_DIMS, POSTED_STEPS, TERM_DIMS, THRESHOLD_DIMS, THRESHOLD_STEPS};
use super::filter_set::FilterSet;
use super::query::{self, RangeStats};
use super::types::{FacetAmenity, FacetBucket, FacetFlag, FacetOption, FacetRange, FacetThreshold, OfferFacets};

const PRICE_SCALE: f64 = 100.0;

fn options(filters: &FilterSet, dim: Dim, found: Vec<(String, i64)>) -> Vec<FacetOption> {
    let selected = filters.selected(dim);
    let mut out: Vec<FacetOption> = found
        .into_iter()
        .map(|(value, count)| FacetOption { selected: selected.contains(&value), value, count })
        .collect();
    for value in selected {
        if !out.iter().any(|option| &option.value == value) {
            out.push(FacetOption { value: value.clone(), count: 0, selected: true });
        }
    }
    out
}

fn thresholds(filters: &FilterSet, dim: Dim, steps: &[i32], counts: Vec<i64>) -> Vec<FacetThreshold> {
    let selected = filters.threshold(dim).map(i32::from);
    steps
        .iter()
        .zip(counts)
        .map(|(value, count)| FacetThreshold { value: *value, count, selected: selected == Some(*value) })
        .collect()
}

fn range(stats: RangeStats, selected_min: Option<f64>, selected_max: Option<f64>) -> FacetRange {
    FacetRange {
        min: stats.min,
        max: stats.max,
        selected_min,
        selected_max,
        buckets: stats.buckets.into_iter().map(|(from, to, count)| FacetBucket { from, to, count }).collect(),
    }
}

pub async fn facets(kernel: &Kernel, city: City, request: PublicOfferQuery) -> Result<OfferFacets> {
    let pool = kernel.db.pool();
    let filters = FilterSet::parse(pool, &request).await?;
    let filters = &filters;

    let total = query::total(pool, city, filters).await?;
    let mut terms = try_join_all(TERM_DIMS.iter().map(|(dim, expression)| query::terms(pool, city, filters, *dim, expression))).await?;
    let mut counts = try_join_all(THRESHOLD_DIMS.iter().map(|(dim, expression)| query::thresholds(pool, city, filters, *dim, expression, &THRESHOLD_STEPS))).await?;
    let flag_counts = try_join_all(FLAG_DIMS.iter().map(|(dim, _, predicate)| query::counts(pool, city, filters, *dim, vec![predicate.to_string()]))).await?;
    let posted = query::posted(pool, city, filters, &POSTED_STEPS).await?;
    let price = query::range(pool, city, filters, Dim::Price, col::PRICE, PRICE_SCALE).await?;
    let area = query::range(pool, city, filters, Dim::Area, col::AREA, 1.0).await?;
    let plot_area = query::range(pool, city, filters, Dim::PlotArea, col::PLOT_AREA, 1.0).await?;
    let amenity_rows = query::amenity_counts(pool, city, filters).await?;

    let codes: Vec<String> = amenity_rows.iter().map(|(code, _)| code.clone()).collect();
    let details = amenity_details(pool, &codes).await?;
    let amenities = details
        .into_iter()
        .map(|detail| {
            let count = amenity_rows.iter().find(|(code, _)| code == &detail.code).map_or(0, |(_, count)| *count);
            FacetAmenity {
                selected: filters.amenities.contains(&detail.code),
                code: detail.code,
                name_en: detail.name_en,
                name_fr: detail.name_fr,
                group_code: detail.group_code,
                group_name_en: detail.group_name_en,
                group_name_fr: detail.group_name_fr,
                icon: detail.icon,
                count,
            }
        })
        .collect();

    let flags = FLAG_DIMS
        .iter()
        .zip(flag_counts)
        .map(|((dim, code, _), count)| FacetFlag { code: (*code).to_string(), count: count.first().copied().unwrap_or(0), selected: filters.flag(*dim) })
        .collect();

    let mut take_terms = |index: usize| options(filters, TERM_DIMS[index].0, std::mem::take(&mut terms[index]));
    let offer_kind = take_terms(0);
    let property_type = take_terms(1);
    let furnished = take_terms(2);
    let condition = take_terms(3);
    let water = take_terms(4);
    let electricity = take_terms(5);
    let road_access = take_terms(6);
    let document_type = take_terms(7);
    let pets = take_terms(8);
    let smoking = take_terms(9);
    let neighborhood = take_terms(10);

    let mut take_thresholds = |index: usize| thresholds(filters, THRESHOLD_DIMS[index].0, &THRESHOLD_STEPS, std::mem::take(&mut counts[index]));
    let bedrooms = take_thresholds(0);
    let bathrooms = take_thresholds(1);
    let rooms = take_thresholds(2);
    let parking = take_thresholds(3);

    Ok(OfferFacets {
        total,
        offer_kind,
        property_type,
        furnished,
        condition,
        water,
        electricity,
        road_access,
        document_type,
        pets,
        smoking,
        neighborhood,
        bedrooms,
        bathrooms,
        rooms,
        parking,
        posted_within: thresholds(filters, Dim::PostedWithin, &POSTED_STEPS, posted),
        price: range(price, filters.min_price.map(|value| value as f64 / PRICE_SCALE), filters.max_price.map(|value| value as f64 / PRICE_SCALE)),
        area: range(area, filters.area_min, filters.area_max),
        plot_area: range(plot_area, filters.plot_area_min, filters.plot_area_max),
        flags,
        amenities,
    })
}
