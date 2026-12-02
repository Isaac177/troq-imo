use kernel::error::ErrorCode;

pub const MEDIA_UNSUPPORTED: ErrorCode = ErrorCode::new("MEDIA_UNSUPPORTED");
pub const MEDIA_CORRUPT: ErrorCode = ErrorCode::new("MEDIA_CORRUPT");
pub const MEDIA_LIMIT_REACHED: ErrorCode = ErrorCode::new("MEDIA_LIMIT_REACHED");
