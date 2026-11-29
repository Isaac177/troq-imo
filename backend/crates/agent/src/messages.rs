use kernel::error::ErrorCode;

pub const AGENT_NOT_CONFIGURED: ErrorCode = ErrorCode::new("AGENT_NOT_CONFIGURED");
pub const AGENT_TASK_NOT_FOUND: ErrorCode = ErrorCode::new("AGENT_TASK_NOT_FOUND");
pub const AGENT_TASK_STATE_INVALID: ErrorCode = ErrorCode::new("AGENT_TASK_STATE_INVALID");
pub const AGENT_REQUEST_REQUIRED: ErrorCode = ErrorCode::new("AGENT_REQUEST_REQUIRED");
pub const AGENT_REQUEST_TOO_LONG: ErrorCode = ErrorCode::new("AGENT_REQUEST_TOO_LONG");
pub const AGENT_ANSWER_REQUIRED: ErrorCode = ErrorCode::new("AGENT_ANSWER_REQUIRED");
pub const AGENT_QUESTION_NOT_FOUND: ErrorCode = ErrorCode::new("AGENT_QUESTION_NOT_FOUND");
pub const AGENT_ATTACHMENT_INVALID: ErrorCode = ErrorCode::new("AGENT_ATTACHMENT_INVALID");
pub const AGENT_ATTACHMENT_LIMIT: ErrorCode = ErrorCode::new("AGENT_ATTACHMENT_LIMIT");
pub const AGENT_EVIDENCE_NOT_FOUND: ErrorCode = ErrorCode::new("AGENT_EVIDENCE_NOT_FOUND");
pub const AGENT_REPLACEMENT_REQUIRED: ErrorCode = ErrorCode::new("AGENT_REPLACEMENT_REQUIRED");
pub const AGENT_REPLACEMENT_INVALID: ErrorCode = ErrorCode::new("AGENT_REPLACEMENT_INVALID");
pub const AGENT_RETRY_LIMIT: ErrorCode = ErrorCode::new("AGENT_RETRY_LIMIT");

pub const PROVIDER_UNAVAILABLE: &str = "AGENT_PROVIDER_UNAVAILABLE";
pub const OUTPUT_INVALID: &str = "AGENT_OUTPUT_INVALID";
pub const STEP_LIMIT: &str = "AGENT_STEP_LIMIT";
pub const ACCESS_LOST: &str = "AGENT_ACCESS_LOST";
