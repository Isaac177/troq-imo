use kernel::error::ErrorCode;

pub const OFFER_KIND_NOT_FOUND: ErrorCode = ErrorCode::new("OFFER_KIND_NOT_FOUND");
pub const OFFER_KIND_NAME_INVALID: ErrorCode = ErrorCode::new("OFFER_KIND_NAME_INVALID");
pub const OFFER_KIND_ICON_INVALID: ErrorCode = ErrorCode::new("OFFER_KIND_ICON_INVALID");
pub const OFFER_KIND_CODE_INVALID: ErrorCode = ErrorCode::new("OFFER_KIND_CODE_INVALID");
pub const OFFER_KIND_CODE_EXHAUSTED: ErrorCode = ErrorCode::new("OFFER_KIND_CODE_EXHAUSTED");
pub const OFFER_KIND_UNKNOWN: ErrorCode = ErrorCode::new("OFFER_KIND_UNKNOWN");
pub const OFFER_KIND_INACTIVE: ErrorCode = ErrorCode::new("OFFER_KIND_INACTIVE");
pub const OFFER_KIND_STATUS_INVALID: ErrorCode = ErrorCode::new("OFFER_KIND_STATUS_INVALID");
pub const OFFER_KIND_IN_USE: ErrorCode = ErrorCode::new("OFFER_KIND_IN_USE");
