use axum::extract::State;
use axum::Json;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::product::Product;
use serde_json::Value;
use utoipa::OpenApi;

use crate::contract;
use crate::health::{Health, HealthMetadata, HealthResponse};
use crate::registry;

#[derive(OpenApi)]
#[openapi(
    info(title = "Mungini API", version = "0.1.0"),
    paths(crate::health::health, crate::amenities::groups, crate::amenities::amenities, crate::product::product),
    components(schemas(
        Health, HealthMetadata, HealthResponse,
        crate::product::ProductView, crate::product::ProductOfferView,
        crate::product::ProductModules,
        domain::properties::property_types::types::PropertyTypePublicView
    ))
)]
struct ApiDoc;

pub fn document(product: &Product) -> anyhow::Result<Value> {
    let mut merged = ApiDoc::openapi();
    for module in registry::documents(product) {
        merged.merge(module);
    }
    let mut value = serde_json::to_value(&merged)?;
    contract::finish(&mut value)?;
    Ok(value)
}

pub async fn serve(State(kernel): State<Kernel>) -> Result<Json<Value>> {
    document(&kernel.config.product)
        .map(Json)
        .map_err(|error| Error::internal(error.to_string()))
}
