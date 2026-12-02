mod attribute_filters;
mod backend;
mod card_attributes;
mod card_rows;
mod cards;
mod counts;
mod covers;
mod facet_buckets;
mod facet_cache;
mod facet_extras;
mod facet_sql;
mod facets;
mod filter_sql;
mod handler;
mod lang;
mod messages;
mod option_labels;
mod params;
mod query_parse;
mod ranking;
mod ranking_admin;
mod ranking_catalog;
mod routes;
mod search_sql;
mod service;
mod sql_backend;
mod suggest;
mod terms;
mod types;

use utoipa::OpenApi;

pub use backend::SearchBackend;
pub use counts::{category_counts, category_own_counts};
pub use messages::SEARCH_QUERY_INVALID;
pub use ranking::RankingWeights;
pub use routes::{admin_ranking_routes, public_search_routes};
pub use sql_backend::SqlSearchBackend;
pub use types::{
    AttributeCondition, AttributeFilter, CardAttribute, CategoryScope, CategorySuggestion, FacetBucket, FacetFilter, FacetOption,
    FacetResponse, GeoFilter, ListingCard, PriceView, RegionSuggestion, SearchPage, SearchQuery, SortKey, SuggestQuery,
    SuggestResponse, TermSuggestion,
};

#[derive(OpenApi)]
#[openapi(
    paths(handler::list, handler::facets, handler::suggest, ranking_admin::list, ranking_admin::save),
    components(schemas(
        types::ListingCard,
        types::PriceView,
        types::CardAttribute,
        types::FacetOption,
        types::FacetBucket,
        types::FacetFilter,
        types::FacetResponse,
        ranking_admin::RankingSettingView,
        ranking_admin::RankingSettingsInput,
        types::CategorySuggestion,
        types::TermSuggestion,
        types::RegionSuggestion,
        types::SuggestResponse
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
