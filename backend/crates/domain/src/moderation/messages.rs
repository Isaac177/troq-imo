use kernel::error::ErrorCode;

pub const MODERATION_REJECTED: ErrorCode = ErrorCode::new("MODERATION_REJECTED");
pub const MODERATION_LISTING_NOT_FOUND: ErrorCode = ErrorCode::new("MODERATION_LISTING_NOT_FOUND");
pub const REPORT_REASON_UNKNOWN: ErrorCode = ErrorCode::new("OFFER_REPORT_REASON_UNKNOWN");
pub const TRUST_OWNER_NOT_FOUND: ErrorCode = ErrorCode::new("TRUST_OWNER_NOT_FOUND");
pub const TRUST_LEVEL_INVALID: ErrorCode = ErrorCode::new("TRUST_LEVEL_INVALID");
pub const TRUST_STRIKE_INVALID: ErrorCode = ErrorCode::new("TRUST_STRIKE_INVALID");
pub const TRUST_STRIKE_NOT_FOUND: ErrorCode = ErrorCode::new("TRUST_STRIKE_NOT_FOUND");
pub const TRUST_STRIKE_REVOKED: ErrorCode = ErrorCode::new("TRUST_STRIKE_REVOKED");
pub const TRUST_NOTE_TOO_LONG: ErrorCode = ErrorCode::new("TRUST_NOTE_TOO_LONG");
pub const TRUST_LIMIT_DAYS_INVALID: ErrorCode = ErrorCode::new("TRUST_LIMIT_DAYS_INVALID");
pub const TRUST_KIND_INVALID: ErrorCode = ErrorCode::new("TRUST_KIND_INVALID");
pub const MODERATION_SETTING_INVALID: ErrorCode = ErrorCode::new("MODERATION_SETTING_INVALID");
pub const MODERATION_SETTING_NOT_FOUND: ErrorCode = ErrorCode::new("MODERATION_SETTING_NOT_FOUND");
