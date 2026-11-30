use kernel::error::ErrorCode;

pub const OFFER_NOT_FOUND: ErrorCode = ErrorCode::new("OFFER_NOT_FOUND");
pub const OFFER_INVALID_STATUS: ErrorCode = ErrorCode::new("OFFER_INVALID_STATUS");
pub const OFFER_INVALID_KIND: ErrorCode = ErrorCode::new("OFFER_INVALID_KIND");
pub const OFFER_INVALID_SORT: ErrorCode = ErrorCode::new("OFFER_INVALID_SORT");
pub const OFFER_INVALID_FIELD: ErrorCode = ErrorCode::new("OFFER_INVALID_FIELD");
pub const OFFER_INVALID_PRICE: ErrorCode = ErrorCode::new("OFFER_INVALID_PRICE");
pub const OFFER_INVALID_DECISION: ErrorCode = ErrorCode::new("OFFER_INVALID_DECISION");
pub const OFFER_VERSION_CONFLICT: ErrorCode = ErrorCode::new("OFFER_VERSION_CONFLICT");
pub const OFFER_NOT_EDITABLE: ErrorCode = ErrorCode::new("OFFER_NOT_EDITABLE");
pub const OFFER_NOT_LIVE: ErrorCode = ErrorCode::new("OFFER_NOT_LIVE");
pub const OFFER_OWN_CONTACT: ErrorCode = ErrorCode::new("OFFER_OWN_CONTACT");
pub const OFFER_WHATSAPP_MISSING: ErrorCode = ErrorCode::new("OFFER_WHATSAPP_MISSING");
pub const OFFER_PRICE_REQUIRED: ErrorCode = ErrorCode::new("OFFER_PRICE_REQUIRED");
pub const OFFER_DESCRIPTION_REQUIRED: ErrorCode = ErrorCode::new("OFFER_DESCRIPTION_REQUIRED");
pub const OFFER_PHOTO_REQUIRED: ErrorCode = ErrorCode::new("OFFER_PHOTO_REQUIRED");
pub const OFFER_TITLE_REQUIRED: ErrorCode = ErrorCode::new("OFFER_TITLE_REQUIRED");
pub const OFFER_LIVE_EXISTS: ErrorCode = ErrorCode::new("OFFER_LIVE_EXISTS");
pub const OFFER_KIND_CONFLICT: ErrorCode = ErrorCode::new("OFFER_KIND_CONFLICT");
pub const OFFER_REVISION_NOT_FOUND: ErrorCode = ErrorCode::new("OFFER_REVISION_NOT_FOUND");
pub const OFFER_REVISION_NOT_PENDING: ErrorCode = ErrorCode::new("OFFER_REVISION_NOT_PENDING");
pub const OFFER_REVISION_VERSION_CONFLICT: ErrorCode =
    ErrorCode::new("OFFER_REVISION_VERSION_CONFLICT");
pub const OFFER_PRICE_ON_REQUEST_INVALID: ErrorCode =
    ErrorCode::new("OFFER_PRICE_ON_REQUEST_INVALID");
pub const OFFER_EXPIRED: ErrorCode = ErrorCode::new("OFFER_EXPIRED");
pub const OFFER_PROPERTY_NOT_FOUND: ErrorCode = ErrorCode::new("OFFER_PROPERTY_NOT_FOUND");
pub const OFFER_PROPERTY_UNAVAILABLE: ErrorCode = ErrorCode::new("OFFER_PROPERTY_UNAVAILABLE");
pub const OFFER_PROPERTY_TYPE_REQUIRED: ErrorCode = ErrorCode::new("OFFER_PROPERTY_TYPE_REQUIRED");
pub const OFFER_PROPERTY_INCOMPLETE: ErrorCode = ErrorCode::new("OFFER_PROPERTY_INCOMPLETE");
pub const OFFER_PROPERTY_TYPE_UNKNOWN: ErrorCode = ErrorCode::new("OFFER_PROPERTY_TYPE_UNKNOWN");
pub const OFFER_OWNER_NOT_ACTIVE: ErrorCode = ErrorCode::new("OFFER_OWNER_NOT_ACTIVE");
pub const OFFER_REASON_REQUIRED: ErrorCode = ErrorCode::new("OFFER_REASON_REQUIRED");
pub const OFFER_REASON_UNKNOWN: ErrorCode = ErrorCode::new("OFFER_REASON_UNKNOWN");
pub const OFFER_REASON_NOT_ALLOWED: ErrorCode = ErrorCode::new("OFFER_REASON_NOT_ALLOWED");
pub const OFFER_GUIDANCE_TOO_LONG: ErrorCode = ErrorCode::new("OFFER_GUIDANCE_TOO_LONG");
pub const OFFER_MEDIA_NOT_FOUND: ErrorCode = ErrorCode::new("OFFER_MEDIA_NOT_FOUND");
pub const OFFER_MEDIA_NOT_EDITABLE: ErrorCode = ErrorCode::new("OFFER_MEDIA_NOT_EDITABLE");
pub const OFFER_MEDIA_CONTENT_INVALID: ErrorCode = ErrorCode::new("OFFER_MEDIA_CONTENT_INVALID");
pub const OFFER_MEDIA_MIME_TYPE_INVALID: ErrorCode =
    ErrorCode::new("OFFER_MEDIA_MIME_TYPE_INVALID");
pub const OFFER_MEDIA_ALT_TOO_LONG: ErrorCode = ErrorCode::new("OFFER_MEDIA_ALT_TOO_LONG");
pub const OFFER_MEDIA_COVER_NOT_READY: ErrorCode = ErrorCode::new("OFFER_MEDIA_COVER_NOT_READY");
pub const OFFER_MEDIA_COVER_CANNOT_BE_CLEARED: ErrorCode =
    ErrorCode::new("OFFER_MEDIA_COVER_CANNOT_BE_CLEARED");
pub const OFFER_MEDIA_LIMIT_REACHED: ErrorCode = ErrorCode::new("OFFER_MEDIA_LIMIT_REACHED");
pub const OFFER_MEDIA_ORDER_INVALID: ErrorCode = ErrorCode::new("OFFER_MEDIA_ORDER_INVALID");
pub const OFFER_THREAD_NOT_FOUND: ErrorCode = ErrorCode::new("OFFER_THREAD_NOT_FOUND");
pub const OFFER_MESSAGE_BODY_INVALID: ErrorCode = ErrorCode::new("OFFER_MESSAGE_BODY_INVALID");
pub const OFFER_REPORT_NOT_FOUND: ErrorCode = ErrorCode::new("OFFER_REPORT_NOT_FOUND");
pub const OFFER_REPORT_EXISTS: ErrorCode = ErrorCode::new("OFFER_REPORT_EXISTS");
pub const OFFER_REPORT_STATUS_INVALID: ErrorCode = ErrorCode::new("OFFER_REPORT_STATUS_INVALID");
pub const OFFER_REPORT_REASON_UNKNOWN: ErrorCode = ErrorCode::new("OFFER_REPORT_REASON_UNKNOWN");
pub const OFFER_REPORT_NOTE_TOO_LONG: ErrorCode = ErrorCode::new("OFFER_REPORT_NOTE_TOO_LONG");
pub const OFFER_NEIGHBORHOOD_REQUIRED: ErrorCode = ErrorCode::new("OFFER_NEIGHBORHOOD_REQUIRED");
pub const OFFER_STANDALONE_REVISION_UNSUPPORTED: ErrorCode = ErrorCode::new("OFFER_STANDALONE_REVISION_UNSUPPORTED");
pub const OFFER_PROPERTY_FEATURES_INHERITED: ErrorCode = ErrorCode::new("OFFER_PROPERTY_FEATURES_INHERITED");
pub const OFFER_POST_INCOMPLETE: ErrorCode = ErrorCode::new("OFFER_POST_INCOMPLETE");
