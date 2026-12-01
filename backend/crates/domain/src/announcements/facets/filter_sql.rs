use sqlx::{Postgres, QueryBuilder};

use super::super::query_public::VISIBLE_SQL;
use super::super::search::{SearchTerms, FUZZY_MIN_LEN};
use super::dimension::{self as col, Dim};
use super::filter_set::FilterSet;

fn push_any(builder: &mut QueryBuilder<'_, Postgres>, expression: &str, values: &[String]) {
    if values.is_empty() {
        return;
    }
    builder
        .push(format!(" AND {expression} = ANY("))
        .push_bind(values.to_vec())
        .push(")");
}

fn push_at_least(builder: &mut QueryBuilder<'_, Postgres>, expression: &str, value: Option<i16>) {
    if let Some(number) = value {
        builder.push(format!(" AND {expression} >= ")).push_bind(number);
    }
}

fn push_measure(builder: &mut QueryBuilder<'_, Postgres>, expression: &str, operator: &str, value: Option<f64>) {
    if let Some(number) = value {
        builder
            .push(format!(" AND {expression} {operator} ("))
            .push_bind(number)
            .push(")::numeric");
    }
}

fn push_flag(builder: &mut QueryBuilder<'_, Postgres>, predicate: &str, enabled: bool) {
    if enabled {
        builder.push(format!(" AND {predicate}"));
    }
}

pub fn push_search(builder: &mut QueryBuilder<'_, Postgres>, terms: &SearchTerms) {
    for token in &terms.tokens {
        builder
            .push(" AND (s.vec @@ offer_search_token(")
            .push_bind(token.clone())
            .push(")");
        if token.len() >= FUZZY_MIN_LEN {
            builder.push(" OR ").push_bind(token.clone()).push("::text <% s.terms");
        }
        builder.push(")");
    }
}

pub fn push(builder: &mut QueryBuilder<'_, Postgres>, filters: &FilterSet, skip: Option<Dim>) {
    let on = |dim: Dim| skip != Some(dim);
    builder.push(VISIBLE_SQL);
    if let Some(seller) = filters.seller.as_ref() {
        builder.push(" AND o.owner_id = ").push_bind(seller.clone());
    }
    if let Some(terms) = filters.search.as_ref() {
        push_search(builder, terms);
    }
    if on(Dim::OfferKind) {
        push_any(builder, col::KIND, &filters.offer_kind);
    }
    if on(Dim::PropertyType) {
        push_any(builder, col::PROPERTY_TYPE, &filters.property_type);
    }
    if on(Dim::Furnished) {
        push_any(builder, col::FURNISHED, &filters.furnished);
    }
    if on(Dim::Condition) {
        push_any(builder, col::CONDITION, &filters.condition);
    }
    if on(Dim::Water) {
        push_any(builder, col::WATER, &filters.water);
    }
    if on(Dim::Electricity) {
        push_any(builder, col::ELECTRICITY, &filters.electricity);
    }
    if on(Dim::RoadAccess) {
        push_any(builder, col::ROAD_ACCESS, &filters.road_access);
    }
    if on(Dim::DocumentType) {
        push_any(builder, col::DOCUMENT_TYPE, &filters.document_type);
    }
    if on(Dim::Pets) {
        push_any(builder, col::PETS, &filters.pets);
    }
    if on(Dim::Smoking) {
        push_any(builder, col::SMOKING, &filters.smoking);
    }
    if on(Dim::Neighborhood) {
        push_any(builder, col::NEIGHBORHOOD, &filters.neighborhood);
    }
    if on(Dim::Bedrooms) {
        push_at_least(builder, col::BEDROOMS, filters.bedrooms_min);
    }
    if on(Dim::Bathrooms) {
        push_at_least(builder, col::BATHROOMS, filters.bathrooms_min);
    }
    if on(Dim::Rooms) {
        push_at_least(builder, col::ROOMS, filters.rooms_min);
    }
    if on(Dim::Parking) {
        push_at_least(builder, col::PARKING, filters.parking_min);
    }
    if on(Dim::Price) {
        if let Some(min) = filters.min_price {
            builder.push(" AND o.price_cdf >= ").push_bind(min);
        }
        if let Some(max) = filters.max_price {
            builder.push(" AND o.price_cdf <= ").push_bind(max);
        }
    }
    if on(Dim::Area) {
        push_measure(builder, col::AREA, ">=", filters.area_min);
        push_measure(builder, col::AREA, "<=", filters.area_max);
    }
    if on(Dim::PlotArea) {
        push_measure(builder, col::PLOT_AREA, ">=", filters.plot_area_min);
        push_measure(builder, col::PLOT_AREA, "<=", filters.plot_area_max);
    }
    if on(Dim::Guard) {
        push_flag(builder, col::GUARD, filters.guard);
    }
    if on(Dim::Fence) {
        push_flag(builder, col::FENCE, filters.fence);
    }
    if on(Dim::Camera) {
        push_flag(builder, col::CAMERA, filters.camera);
    }
    if on(Dim::FencedPlot) {
        push_flag(builder, col::FENCED_PLOT, filters.fenced_plot);
    }
    if on(Dim::VerifiedOwner) {
        push_flag(builder, col::VERIFIED_OWNER, filters.verified_owner);
    }
    if on(Dim::PostedWithin) {
        if let Some(days) = filters.posted_within {
            builder
                .push(" AND o.published_at >= now() - (")
                .push_bind(i32::from(days))
                .push("::int * interval '1 day')");
        }
    }
    if on(Dim::Amenities) && !filters.amenities.is_empty() {
        builder
            .push(format!(" AND {} ?& ", col::AMENITIES))
            .push_bind(filters.amenities.clone());
    }
}
