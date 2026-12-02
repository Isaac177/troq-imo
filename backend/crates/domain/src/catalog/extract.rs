use axum::extract::rejection::{JsonRejection, QueryRejection};
use axum::extract::{Json, Query};
use kernel::error::codes::MALFORMED_REQUEST;
use kernel::error::{Error, Result};
use kernel::paging::PageRequest;

pub fn body<T>(result: std::result::Result<Json<T>, JsonRejection>) -> Result<T> {
    result.map(|Json(value)| value).map_err(|_| Error::bad_request(MALFORMED_REQUEST))
}

pub fn query<T>(result: std::result::Result<Query<T>, QueryRejection>) -> Result<T> {
    result.map(|Query(value)| value).map_err(|_| Error::bad_request(MALFORMED_REQUEST))
}

pub fn paging(page: Option<u32>, page_size: Option<u32>) -> Result<PageRequest> {
    let default = PageRequest::default();
    PageRequest { page: page.unwrap_or(default.page), page_size: page_size.unwrap_or(default.page_size) }.validated()
}

pub fn search_pattern(value: Option<&str>) -> Option<String> {
    value.map(str::trim).filter(|text| !text.is_empty() && text.chars().count() <= 80).map(|text| {
        format!("%{}%", text.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_"))
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn search_pattern_escapes_wildcards_and_skips_blanks() {
        assert_eq!(search_pattern(Some(" a_b% ")), Some("%a\\_b\\%%".to_string()));
        assert_eq!(search_pattern(Some("  ")), None);
        assert_eq!(search_pattern(None), None);
    }

    #[test]
    fn paging_applies_defaults_and_bounds() {
        assert_eq!(paging(None, None).unwrap().page_size, 20);
        assert!(paging(Some(0), None).is_err());
        assert!(paging(None, Some(101)).is_err());
    }
}
