use base64::Engine;
use kernel::error::{Error, Result};
use serde_json::json;

use super::messages::{
    APPLICATION_COVER_TOO_LONG, APPLICATION_CV_INVALID, APPLICATION_CV_TOO_LARGE, APPLICATION_CV_UNSUPPORTED,
    APPLICATION_MESSAGE_INVALID, APPLICATION_NOTE_TOO_LONG, APPLICATION_STATUS_INVALID, APPLICATION_TRANSITION_INVALID,
};
use super::types::{
    CvInput, COVER_LIMIT, CV_MAX_BYTES, HIRED, INTERVIEW, MESSAGE_LIMIT, NOTE_LIMIT, REJECTED, SHORTLISTED, STATUSES,
    SUBMITTED, VIEWED, WITHDRAWN,
};

pub struct CvFile {
    pub bytes: Vec<u8>,
    pub extension: &'static str,
    pub mime: &'static str,
    pub file_name: String,
}

pub fn status(value: &str) -> Result<&'static str> {
    let wanted = value.trim().to_ascii_uppercase();
    STATUSES
        .iter()
        .copied()
        .find(|code| *code == wanted)
        .ok_or_else(|| Error::bad_request(APPLICATION_STATUS_INVALID))
}

pub fn optional_status(value: Option<&str>) -> Result<Option<&'static str>> {
    value.map(str::trim).filter(|text| !text.is_empty()).map(status).transpose()
}

pub fn employer_targets(from: &str) -> &'static [&'static str] {
    match from {
        SUBMITTED => &[VIEWED, SHORTLISTED, REJECTED],
        VIEWED => &[SHORTLISTED, INTERVIEW, REJECTED],
        SHORTLISTED => &[INTERVIEW, HIRED, REJECTED],
        INTERVIEW => &[SHORTLISTED, HIRED, REJECTED],
        _ => &[],
    }
}

pub fn can_withdraw(from: &str) -> bool {
    matches!(from, SUBMITTED | VIEWED | SHORTLISTED | INTERVIEW)
}

pub fn employer_transition(from: &str, to: &str) -> Result<&'static str> {
    let target = status(to)?;
    if employer_targets(from).contains(&target) {
        Ok(target)
    } else {
        Err(Error::conflict(APPLICATION_TRANSITION_INVALID).with_params(json!({ "from": from, "to": target })))
    }
}

pub fn withdraw_transition(from: &str) -> Result<&'static str> {
    if can_withdraw(from) {
        Ok(WITHDRAWN)
    } else {
        Err(Error::conflict(APPLICATION_TRANSITION_INVALID).with_params(json!({ "from": from, "to": WITHDRAWN })))
    }
}

pub fn cover(value: Option<&str>) -> Result<String> {
    let text = value.map(str::trim).unwrap_or_default();
    if text.chars().count() > COVER_LIMIT {
        return Err(Error::bad_request(APPLICATION_COVER_TOO_LONG).with_params(json!({ "max": COVER_LIMIT })));
    }
    Ok(text.to_string())
}

pub fn note(value: Option<&str>) -> Result<Option<String>> {
    let text = value.map(str::trim).filter(|text| !text.is_empty());
    match text {
        Some(text) if text.chars().count() > NOTE_LIMIT => {
            Err(Error::bad_request(APPLICATION_NOTE_TOO_LONG).with_params(json!({ "max": NOTE_LIMIT })))
        }
        Some(text) => Ok(Some(text.to_string())),
        None => Ok(None),
    }
}

pub fn message(value: &str) -> Result<String> {
    let text = value.trim();
    if text.is_empty() || text.chars().count() > MESSAGE_LIMIT {
        return Err(Error::bad_request(APPLICATION_MESSAGE_INVALID).with_params(json!({ "max": MESSAGE_LIMIT })));
    }
    Ok(text.to_string())
}

pub fn detect_cv(bytes: &[u8]) -> Option<(&'static str, &'static str)> {
    if bytes.starts_with(b"%PDF-") {
        Some(("pdf", "application/pdf"))
    } else if bytes.starts_with(&[0xD0, 0xCF, 0x11, 0xE0]) {
        Some(("doc", "application/msword"))
    } else if bytes.starts_with(b"PK\x03\x04") {
        Some(("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"))
    } else {
        None
    }
}

pub fn cv(input: &CvInput) -> Result<CvFile> {
    let file_name = kernel::files::clean_file_name(&input.file_name)?;
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(input.content.trim())
        .map_err(|_| Error::bad_request(APPLICATION_CV_INVALID))?;
    if bytes.is_empty() {
        return Err(Error::bad_request(APPLICATION_CV_INVALID));
    }
    if bytes.len() > CV_MAX_BYTES {
        return Err(Error::bad_request(APPLICATION_CV_TOO_LARGE).with_params(json!({ "maxBytes": CV_MAX_BYTES })));
    }
    let (extension, mime) = detect_cv(&bytes).ok_or_else(|| Error::bad_request(APPLICATION_CV_UNSUPPORTED))?;
    let declared = input.mime_type.trim().to_ascii_lowercase();
    let compatible = declared == mime || declared == "application/octet-stream";
    if !compatible {
        return Err(Error::bad_request(APPLICATION_CV_UNSUPPORTED));
    }
    Ok(CvFile { bytes, extension, mime, file_name })
}

pub fn like_pattern(value: Option<&str>) -> Option<String> {
    let text = value.map(str::trim).filter(|text| !text.is_empty())?;
    let escaped = text.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_");
    Some(format!("%{escaped}%"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn employer_cannot_skip_or_leave_terminal_states() {
        assert!(employer_transition(SUBMITTED, "shortlisted").is_ok());
        assert!(employer_transition(SUBMITTED, "HIRED").is_err());
        assert!(employer_transition(REJECTED, SHORTLISTED).is_err());
        assert!(employer_transition(HIRED, REJECTED).is_err());
        assert!(employer_transition(VIEWED, WITHDRAWN).is_err());
        assert!(employer_transition(VIEWED, "BOGUS").is_err());
    }

    #[test]
    fn candidate_withdraws_only_open_applications() {
        for open in [SUBMITTED, VIEWED, SHORTLISTED, INTERVIEW] {
            assert_eq!(withdraw_transition(open).unwrap(), WITHDRAWN);
        }
        for closed in [REJECTED, HIRED, WITHDRAWN] {
            assert!(withdraw_transition(closed).is_err());
        }
    }

    #[test]
    fn cover_and_note_are_bounded() {
        assert_eq!(cover(None).unwrap(), "");
        assert!(cover(Some(&"a".repeat(COVER_LIMIT + 1))).is_err());
        assert_eq!(note(Some("  ")).unwrap(), None);
        assert!(note(Some(&"a".repeat(NOTE_LIMIT + 1))).is_err());
        assert!(message("  ").is_err());
        assert_eq!(message(" hi ").unwrap(), "hi");
    }

    #[test]
    fn cv_files_are_detected_by_content() {
        assert_eq!(detect_cv(b"%PDF-1.7 rest").unwrap().0, "pdf");
        assert_eq!(detect_cv(b"PK\x03\x04zip").unwrap().0, "docx");
        assert!(detect_cv(b"<html>").is_none());
        let encoded = base64::engine::general_purpose::STANDARD.encode(b"%PDF-1.4 body");
        let ok = CvInput { file_name: "cv.pdf".into(), mime_type: "application/pdf".into(), content: encoded.clone() };
        assert_eq!(cv(&ok).unwrap().extension, "pdf");
        let wrong = CvInput { file_name: "cv.pdf".into(), mime_type: "image/png".into(), content: encoded };
        assert!(cv(&wrong).is_err());
    }

    #[test]
    fn like_patterns_escape_wildcards() {
        assert_eq!(like_pattern(Some("50%_")).unwrap(), "%50\\%\\_%");
        assert!(like_pattern(Some(" ")).is_none());
    }
}
