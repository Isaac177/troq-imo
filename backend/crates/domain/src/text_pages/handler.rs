use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Path, Query, State};
use kernel::auth::{Actor, RequestId};
use kernel::envelope::Envelope;
use kernel::error::{ErrorBody, Result};
use kernel::kernel::KernelState;
use kernel::paging::Page;

use super::types::{TextPageInput, TextPageQuery, TextPageView};
use super::{extract, service};

#[utoipa::path(
    get, path = "/api/public/text-pages/{slug}", operation_id = "text_page_get", tag = "text_pages",
    params(("slug" = String, Path)),
    responses((status = 200, body = Envelope<TextPageView>), (status = 404, body = ErrorBody))
)]
pub async fn public<S>(State(state): State<S>, RequestId(request_id): RequestId, Path(slug): Path<String>) -> Result<Json<Envelope<TextPageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::public(state.kernel().db.pool(), &slug).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/text-pages", operation_id = "admin_text_pages_list", tag = "text_pages",
    params(TextPageQuery),
    responses((status = 200, body = Envelope<Page<TextPageView>>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody))
)]
pub async fn list<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, query: std::result::Result<Query<TextPageQuery>, QueryRejection>) -> Result<Json<Envelope<Page<TextPageView>>>>
where S: KernelState + Clone + Send + Sync + 'static {
    let query = extract::query(query)?;
    let page = extract::paging(query.page, query.page_size)?;
    Ok(Json(Envelope::ok(service::list(state.kernel().db.pool(), &actor, page).await?, request_id)))
}

#[utoipa::path(
    get, path = "/api/admin/text-pages/{slug}", operation_id = "admin_text_pages_get", tag = "text_pages",
    params(("slug" = String, Path)),
    responses((status = 200, body = Envelope<TextPageView>), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn get<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(slug): Path<String>) -> Result<Json<Envelope<TextPageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::get(state.kernel().db.pool(), &actor, &slug).await?, request_id)))
}

#[utoipa::path(
    put, path = "/api/admin/text-pages/{slug}", operation_id = "admin_text_pages_update", tag = "text_pages",
    params(("slug" = String, Path)), request_body = TextPageInput,
    responses((status = 200, body = Envelope<TextPageView>), (status = 400, body = ErrorBody), (status = 403, body = ErrorBody), (status = 404, body = ErrorBody))
)]
pub async fn update<S>(State(state): State<S>, actor: Actor, RequestId(request_id): RequestId, Path(slug): Path<String>, body: std::result::Result<Json<TextPageInput>, JsonRejection>) -> Result<Json<Envelope<TextPageView>>>
where S: KernelState + Clone + Send + Sync + 'static {
    Ok(Json(Envelope::ok(service::update(state.kernel().db.pool(), &actor, &slug, extract::body(body)?).await?, request_id)))
}
