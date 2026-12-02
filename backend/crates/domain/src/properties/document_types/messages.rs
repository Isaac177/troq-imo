use kernel::error::ErrorCode;

pub const DOCUMENT_TYPE_NOT_FOUND: ErrorCode = ErrorCode::new("DOCUMENT_TYPE_NOT_FOUND");
pub const DOCUMENT_TYPE_NAME_INVALID: ErrorCode = ErrorCode::new("DOCUMENT_TYPE_NAME_INVALID");
pub const DOCUMENT_TYPE_CODE_EXHAUSTED: ErrorCode = ErrorCode::new("DOCUMENT_TYPE_CODE_EXHAUSTED");
pub const DOCUMENT_TYPE_IN_USE: ErrorCode = ErrorCode::new("DOCUMENT_TYPE_IN_USE");
