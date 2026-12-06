use kernel::error::ErrorCode;

pub const TRASH_KIND_INVALID: ErrorCode = ErrorCode::new("TRASH_KIND_INVALID");
pub const TRASH_NOT_FOUND: ErrorCode = ErrorCode::new("TRASH_NOT_FOUND");
pub const TRASH_NOT_DELETED: ErrorCode = ErrorCode::new("TRASH_NOT_DELETED");
pub const TRASH_ALREADY_DELETED: ErrorCode = ErrorCode::new("TRASH_ALREADY_DELETED");
pub const TRASH_REASON_REQUIRED: ErrorCode = ErrorCode::new("TRASH_REASON_REQUIRED");
pub const PURGE_BLOCKED: ErrorCode = ErrorCode::new("PURGE_BLOCKED");
pub const CLEANUP_SELECTION_EMPTY: ErrorCode = ErrorCode::new("CLEANUP_SELECTION_EMPTY");
pub const CLEANUP_PREFIX_INVALID: ErrorCode = ErrorCode::new("CLEANUP_PREFIX_INVALID");
