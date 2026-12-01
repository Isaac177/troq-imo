use kernel::error::ErrorCode;

pub const DEVICE_INVALID: ErrorCode = ErrorCode::new("DEVICE_INVALID");
pub const DEVICE_NOT_FOUND: ErrorCode = ErrorCode::new("DEVICE_NOT_FOUND");
pub const DEVICE_OFFER_NOT_FOUND: ErrorCode = ErrorCode::new("DEVICE_OFFER_NOT_FOUND");
pub const DEVICE_FAVORITES_FULL: ErrorCode = ErrorCode::new("DEVICE_FAVORITES_FULL");
pub const DEVICE_PREFERENCES_INVALID: ErrorCode = ErrorCode::new("DEVICE_PREFERENCES_INVALID");
