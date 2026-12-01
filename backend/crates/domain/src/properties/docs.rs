use utoipa::OpenApi;

use super::activity::handler as activity;
use super::analytics::handler as analytics;
use super::property::handler;
use super::revisions::handler as revisions;

#[derive(OpenApi)]
#[openapi(paths(activity::list, analytics::get, analytics::owner, analytics::offer, analytics::platform, handler::list, handler::get, handler::create, revisions::list, revisions::get, revisions::create, revisions::update, revisions::withdraw, revisions::readiness, revisions::submit, revisions::lifecycle))]
struct PropertiesDoc;

pub fn document() -> utoipa::openapi::OpenApi {
    let mut document = PropertiesDoc::openapi();
    document.merge(super::catalog_docs::document());
    document
}
