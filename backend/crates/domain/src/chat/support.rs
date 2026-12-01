use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Query};
use kernel::error::{codes, Error, Result};

pub fn query<T>(result: std::result::Result<Query<T>, QueryRejection>) -> Result<T> {
    result.map(|Query(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

pub fn body<T>(result: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    result.map(|Json(value)| value).map_err(|_| Error::bad_request(codes::MALFORMED_REQUEST))
}

pub fn paging(page: Option<u32>, page_size: Option<u32>) -> Result<kernel::paging::PageRequest> {
    let default = kernel::paging::PageRequest::default();
    kernel::paging::PageRequest {
        page: page.unwrap_or(default.page),
        page_size: page_size.unwrap_or(default.page_size),
    }
    .validated()
}

pub fn escape_like(value: &str) -> String {
    value.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_")
}
