use std::sync::Arc;

use axum::routing::{get, post};
use axum::Extension;
use domain::pricing::quotes::QuoteChecks;
use axum::Router;
use kernel::kernel::Kernel;

use crate::audience::Audience;
use crate::{amenities, docs, health, payment_callback, product, quote_checks::DomainQuoteChecks, registry, spec};

fn public_core() -> Router<Kernel> {
    Router::new()
        .route("/health", get(health::health))
        .route("/product", get(product::product))
        .route("/payments/callback", post(payment_callback::callback))
        .route("/amenity-groups", get(amenities::groups))
        .route("/amenities", get(amenities::amenities))
}

fn realtime_route() -> Router<Kernel> {
    Router::new()
        .route("/api/realtime", get(domain::realtime::connect::<Kernel>))
        .layer(axum::middleware::from_fn(crate::realtime_token::promote))
}

pub fn router(kernel: Kernel) -> Router {
    let product = kernel.config.product.clone();
    let checks: Arc<dyn QuoteChecks> = Arc::new(DomainQuoteChecks::new(kernel.clone()));
    Router::new()
        .nest(Audience::Public.prefix(), public_core().merge(registry::public(&product)))
        .nest(Audience::Guest.prefix(), registry::guest(&product))
        .nest(Audience::Owner.prefix(), registry::owner(&product))
        .nest(Audience::Admin.prefix(), registry::admin(&product))
        .route("/api/openapi.json", get(spec::serve))
        .route("/api/docs", get(docs::page))
        .merge(realtime_route())
        .layer(Extension(checks))
        .with_state(kernel)
}
