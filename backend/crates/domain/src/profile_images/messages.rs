use kernel::error::ErrorCode;

pub const PROFILE_IMAGE_INVALID: ErrorCode = ErrorCode::new("PROFILE_IMAGE_INVALID");
pub const PROFILE_IMAGE_TOO_LARGE: ErrorCode = ErrorCode::new("PROFILE_IMAGE_TOO_LARGE");
pub const PROFILE_IMAGE_UNSUPPORTED: ErrorCode = ErrorCode::new("PROFILE_IMAGE_UNSUPPORTED");
pub const PROFILE_IMAGE_OWNER_NOT_FOUND: ErrorCode = ErrorCode::new("PROFILE_IMAGE_OWNER_NOT_FOUND");
