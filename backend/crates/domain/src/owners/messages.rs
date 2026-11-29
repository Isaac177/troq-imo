use kernel::error::ErrorCode;

pub const CONTACT_PHONE_INVALID: ErrorCode = ErrorCode::new("OWNER_CONTACT_PHONE_INVALID");
pub const CONTACT_EMAIL_INVALID: ErrorCode = ErrorCode::new("OWNER_CONTACT_EMAIL_INVALID");
pub const WHATSAPP_INVALID: ErrorCode = ErrorCode::new("OWNER_WHATSAPP_INVALID");
pub const APPLICATION_EXISTS: ErrorCode = ErrorCode::new("OWNER_APPLICATION_EXISTS");
pub const APPLICATION_STATE: ErrorCode = ErrorCode::new("OWNER_APPLICATION_STATE_INVALID");
pub const KIND_INVALID: ErrorCode = ErrorCode::new("OWNER_KIND_INVALID");
pub const REASON_INVALID: ErrorCode = ErrorCode::new("OWNER_REASON_INVALID");
pub const DOCUMENT_KIND_INVALID: ErrorCode = ErrorCode::new("OWNER_DOCUMENT_KIND_INVALID");
pub const DOCUMENT_KEY_INVALID: ErrorCode = ErrorCode::new("OWNER_DOCUMENT_KEY_INVALID");
pub const DOCUMENT_REQUIRED: ErrorCode = ErrorCode::new("OWNER_DOCUMENT_REQUIRED");
pub const OWNER_STATUS_INVALID: ErrorCode = ErrorCode::new("OWNER_STATUS_INVALID");
