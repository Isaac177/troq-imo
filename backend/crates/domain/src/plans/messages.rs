use kernel::error::ErrorCode;

pub const PLAN_NOT_FOUND: ErrorCode = ErrorCode::new("PLAN_NOT_FOUND");
pub const PLAN_CODE_TAKEN: ErrorCode = ErrorCode::new("PLAN_CODE_TAKEN");
pub const PLAN_INVALID_FIELD: ErrorCode = ErrorCode::new("PLAN_INVALID_FIELD");
pub const PLAN_VERSION_CONFLICT: ErrorCode = ErrorCode::new("PLAN_VERSION_CONFLICT");
pub const PLAN_NOT_AVAILABLE: ErrorCode = ErrorCode::new("PLAN_NOT_AVAILABLE");
pub const PLAN_FREE_IMMUTABLE: ErrorCode = ErrorCode::new("PLAN_FREE_IMMUTABLE");
pub const PLAN_QUOTA_REACHED: ErrorCode = ErrorCode::new("PLAN_QUOTA_REACHED");
pub const PLAN_OWNER_NOT_FOUND: ErrorCode = ErrorCode::new("PLAN_OWNER_NOT_FOUND");
pub const PLAN_OWNER_NOT_ACTIVE: ErrorCode = ErrorCode::new("PLAN_OWNER_NOT_ACTIVE");
pub const PLAN_PAYMENT_NOT_FOUND: ErrorCode = ErrorCode::new("PLAN_PAYMENT_NOT_FOUND");
pub const PLAN_PAYMENT_PENDING_EXISTS: ErrorCode = ErrorCode::new("PLAN_PAYMENT_PENDING_EXISTS");
pub const PLAN_PAYMENT_INVALID_STATUS: ErrorCode = ErrorCode::new("PLAN_PAYMENT_INVALID_STATUS");
pub const PLAN_PAYMENT_REF_REQUIRED: ErrorCode = ErrorCode::new("PLAN_PAYMENT_REF_REQUIRED");
pub const PLAN_PAYMENT_NOTE_TOO_LONG: ErrorCode = ErrorCode::new("PLAN_PAYMENT_NOTE_TOO_LONG");
pub const PLAN_PAYMENT_REASON_REQUIRED: ErrorCode = ErrorCode::new("PLAN_PAYMENT_REASON_REQUIRED");
pub const PLAN_PAYMENT_REASON_UNKNOWN: ErrorCode = ErrorCode::new("PLAN_PAYMENT_REASON_UNKNOWN");
pub const PLAN_INVALID_DECISION: ErrorCode = ErrorCode::new("PLAN_INVALID_DECISION");
