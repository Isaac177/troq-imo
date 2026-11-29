use axum::extract::State;
use axum::Json;
use domain::properties::property_types::types::PropertyTypePublicView;
use domain::properties::{offer_kinds, property_types};
use kernel::auth::{RequestCity, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::Kernel;
use kernel::product::OfferKind;
use serde::Serialize;
use utoipa::ToSchema;

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ProductOfferView {
    pub code: String,
    pub name_en: String,
    pub name_fr: String,
    pub icon: String,
    pub sort_order: i32,
}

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
    pub offer_kinds: Vec<ProductOfferView>,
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
    RequestCity(city): RequestCity,
    RequestId(request_id): RequestId,
) -> Result<Json<Envelope<ProductView>>> {
    let enabled: Vec<String> = kernel.config.product.codes().into_iter().map(str::to_string).collect();
    let kinds = offer_kinds::service::enabled_for_city(kernel.db.pool(), city, &enabled).await?;
    let codes: Vec<String> = kinds.iter().map(|kind| kind.code.clone()).collect();
    let types = property_types::service::options(kernel.db.pool(), &codes).await?;
    let stay_enabled = kernel.config.product.nightly()
        && kinds.iter().any(|kind| kind.code == OfferKind::RentNightly.as_str());
    let offer_kinds = kinds
        .into_iter()
        .map(|kind| ProductOfferView {
            code: kind.code,
            name_en: kind.name_en,
            name_fr: kind.name_fr,
            icon: kind.icon,
            sort_order: kind.sort_order,
        })
        .collect();
    let modules = ProductModules {
        stays: stay_enabled,
        reservations: stay_enabled,
        pricing: stay_enabled,
        inventory: stay_enabled,
        commissions: stay_enabled,
    };
    Ok(Json(Envelope::ok(
        ProductView { offer_kinds, property_types: types, stay_enabled, modules },
        request_id,
    )))
}
