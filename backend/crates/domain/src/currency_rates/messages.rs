use kernel::error::ErrorCode;

pub const CURRENCY_RATE_INVALID_FIELD: ErrorCode = ErrorCode::new("CURRENCY_RATE_INVALID_FIELD");
pub const CURRENCY_RATE_UNAVAILABLE: ErrorCode = ErrorCode::new("CURRENCY_RATE_UNAVAILABLE");
pub const CURRENCY_UNSUPPORTED: ErrorCode = ErrorCode::new("CURRENCY_UNSUPPORTED");
