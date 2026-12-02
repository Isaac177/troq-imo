use kernel::error::ErrorCode;

pub const CATALOG_IMAGE_INVALID: ErrorCode = ErrorCode::new("CATALOG_IMAGE_INVALID");
pub const CATALOG_IMAGE_TOO_LARGE: ErrorCode = ErrorCode::new("CATALOG_IMAGE_TOO_LARGE");
pub const CATALOG_IMAGE_UNSUPPORTED: ErrorCode = ErrorCode::new("CATALOG_IMAGE_UNSUPPORTED");
pub const CATALOG_IMAGE_NOT_FOUND: ErrorCode = ErrorCode::new("CATALOG_IMAGE_NOT_FOUND");
