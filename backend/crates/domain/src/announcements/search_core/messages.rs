use kernel::error::ErrorCode;

pub const SEARCH_QUERY_INVALID: ErrorCode = ErrorCode::new("SEARCH_QUERY_INVALID");
pub const RANKING_SETTING_UNKNOWN: ErrorCode = ErrorCode::new("RANKING_SETTING_UNKNOWN");
pub const RANKING_SETTING_INVALID: ErrorCode = ErrorCode::new("RANKING_SETTING_INVALID");
