use kernel::error::ErrorCode;

pub const CHAT_NOT_FOUND: ErrorCode = ErrorCode::new("CHAT_NOT_FOUND");
pub const CHAT_CLOSED: ErrorCode = ErrorCode::new("CHAT_CLOSED");
pub const CHAT_BODY_INVALID: ErrorCode = ErrorCode::new("CHAT_BODY_INVALID");
pub const CHAT_KIND_INVALID: ErrorCode = ErrorCode::new("CHAT_KIND_INVALID");
pub const CHAT_SUBJECT_REQUIRED: ErrorCode = ErrorCode::new("CHAT_SUBJECT_REQUIRED");
pub const CHAT_SUBJECT_NOT_FOUND: ErrorCode = ErrorCode::new("CHAT_SUBJECT_NOT_FOUND");
pub const CHAT_OWN_CONTACT: ErrorCode = ErrorCode::new("CHAT_OWN_CONTACT");
pub const CHAT_RATE_LIMITED: ErrorCode = ErrorCode::new("CHAT_RATE_LIMITED");
pub const CHAT_TARGET_INVALID: ErrorCode = ErrorCode::new("CHAT_TARGET_INVALID");
pub const CHAT_TARGET_NOT_FOUND: ErrorCode = ErrorCode::new("CHAT_TARGET_NOT_FOUND");
pub const CHAT_BLOCKED: ErrorCode = ErrorCode::new("CHAT_BLOCKED");
pub const CHAT_BLOCK_NOT_ALLOWED: ErrorCode = ErrorCode::new("CHAT_BLOCK_NOT_ALLOWED");
pub const CHAT_REPORT_REASON_INVALID: ErrorCode = ErrorCode::new("CHAT_REPORT_REASON_INVALID");
pub const CHAT_REPORT_EXISTS: ErrorCode = ErrorCode::new("CHAT_REPORT_EXISTS");
pub const CHAT_REPORT_NOT_FOUND: ErrorCode = ErrorCode::new("CHAT_REPORT_NOT_FOUND");
pub const CHAT_STATUS_INVALID: ErrorCode = ErrorCode::new("CHAT_STATUS_INVALID");
