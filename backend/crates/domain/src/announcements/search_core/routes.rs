use axum::routing::get;
use axum::Router;
use kernel::KernelState;

use super::handler;

pub fn public_search_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new()
        .route("/listings", get(handler::list::<S>))
        .route("/listings/facets", get(handler::facets::<S>))
        .route("/listings/suggest", get(handler::suggest::<S>))
}

pub fn admin_ranking_routes<S>() -> Router<S>
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    Router::new().route("/listing-ranking", get(super::ranking_admin::list::<S>).put(super::ranking_admin::save::<S>))
}
