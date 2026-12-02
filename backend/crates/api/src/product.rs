use axum::extract::State;
use axum::Json;
use domain::properties::property_types::types::PropertyTypePublicView;
use domain::properties::property_types;
use kernel::auth::RequestId;
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::Kernel;
use serde::Serialize;
use utoipa::ToSchema;

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ProductModules {
    pub stays: bool,
    pub reservations: bool,
    pub pricing: bool,
    pub inventory: bool,
    pub commissions: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ProductView {
    pub property_types: Vec<PropertyTypePublicView>,
    pub stay_enabled: bool,
    pub modules: ProductModules,
}

#[utoipa::path(
    get, path = "/api/public/product", operation_id = "public_product",
    responses((status = 200, body = Envelope<ProductView>), (status = 400, body = ErrorBody))
)]
pub async fn product(
    State(kernel): State<Kernel>,
    RequestId(request_id): RequestId,
) -> Result<Json<Envelope<ProductView>>> {
    let types = property_types::service::options(kernel.db.pool()).await?;
    let stay_enabled = kernel.config.product.nightly();
    let modules = ProductModules {
        stays: stay_enabled,
        reservations: stay_enabled,
        pricing: stay_enabled,
        inventory: stay_enabled,
        commissions: stay_enabled,
    };
    Ok(Json(Envelope::ok(
        ProductView { property_types: types, stay_enabled, modules },
        request_id,
    )))
}
