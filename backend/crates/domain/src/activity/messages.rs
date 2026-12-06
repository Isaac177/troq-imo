use kernel::error::ErrorCode;

pub const ACTIVITY_INVALID: ErrorCode = ErrorCode::new("ACTIVITY_INVALID");
pub const ACTIVITY_RATE_LIMITED: ErrorCode = ErrorCode::new("ACTIVITY_RATE_LIMITED");
pub const ACTIVITY_DEVICE_NOT_FOUND: ErrorCode = ErrorCode::new("ACTIVITY_DEVICE_NOT_FOUND");
pub const ACTIVITY_SESSION_CONFLICT: ErrorCode = ErrorCode::new("ACTIVITY_SESSION_CONFLICT");
pub const ACTIVITY_RETENTION_INVALID: ErrorCode = ErrorCode::new("ACTIVITY_RETENTION_INVALID");
