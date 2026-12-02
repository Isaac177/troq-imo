use kernel::error::ErrorCode;

pub use kernel::error::codes::CITY_NOT_FOUND;

pub const REGION_NOT_FOUND: ErrorCode = ErrorCode::new("REGION_NOT_FOUND");
pub const REGION_CITY_MISMATCH: ErrorCode = ErrorCode::new("REGION_CITY_MISMATCH");
pub const REGION_SLUG_TAKEN: ErrorCode = ErrorCode::new("REGION_SLUG_TAKEN");
pub const REGION_FIELD_INVALID: ErrorCode = ErrorCode::new("REGION_FIELD_INVALID");
pub const REGION_LEVEL_INVALID: ErrorCode = ErrorCode::new("REGION_LEVEL_INVALID");
pub const REGION_PARENT_INVALID: ErrorCode = ErrorCode::new("REGION_PARENT_INVALID");
pub const CITY_CODE_TAKEN: ErrorCode = ErrorCode::new("CITY_CODE_TAKEN");
pub const CITY_FIELD_INVALID: ErrorCode = ErrorCode::new("CITY_FIELD_INVALID");
pub const CITY_TIMEZONE_UNSUPPORTED: ErrorCode = ErrorCode::new("CITY_TIMEZONE_UNSUPPORTED");
pub const CITY_LAST_ACTIVE: ErrorCode = ErrorCode::new("CITY_LAST_ACTIVE");
