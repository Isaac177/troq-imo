use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Query};
use kernel::error::codes::MALFORMED_REQUEST;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;

pub fn body<T>(result: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    result
        .map(|Json(value)| value)
        .map_err(|_| Error::bad_request(MALFORMED_REQUEST))
}

pub fn query<T>(result: std::result::Result<Query<T>, QueryRejection>) -> Result<T> {
    result
        .map(|Query(value)| value)
        .map_err(|_| Error::bad_request(MALFORMED_REQUEST))
}

pub fn paging(page: Option<u32>, page_size: Option<u32>) -> Result<PageRequest> {
    let default = PageRequest::default();
    PageRequest {
        page: page.unwrap_or(default.page),
        page_size: page_size.unwrap_or(default.page_size),
    }
    .validated()
}
