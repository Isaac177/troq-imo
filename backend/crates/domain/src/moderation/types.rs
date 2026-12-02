use serde::Serialize;
use serde_json::{json, Value};

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize)]
pub enum Outcome {
    #[serde(rename = "PASS")]
    Pass,
    #[serde(rename = "FLAG")]
    Flag,
    #[serde(rename = "REJECT")]
    Reject,
}

impl Outcome {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Pass => "PASS",
            Self::Flag => "FLAG",
            Self::Reject => "REJECT",
        }
    }

    pub fn from_action(action: &str) -> Option<Self> {
        match action {
            "FLAG" => Some(Self::Flag),
            "REJECT" => Some(Self::Reject),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Flag {
    pub code: String,
    pub action: Outcome,
    pub params: Value,
}

impl Flag {
    pub fn new(code: &str, action: Outcome, params: Value) -> Self {
        Self { code: code.to_string(), action, params }
    }

    pub fn plain(code: &str, action: Outcome) -> Self {
        Self::new(code, action, json!({}))
    }
}

pub fn outcome_of(flags: &[Flag]) -> Outcome {
    flags.iter().map(|flag| flag.action).max().unwrap_or(Outcome::Pass)
}

pub mod codes {
    pub const BANNED_WORD: &str = "BANNED_WORD";
    pub const CONTACT_PHONE: &str = "CONTACT_PHONE";
    pub const CONTACT_LINK: &str = "CONTACT_LINK";
    pub const DUPLICATE_SAME_OWNER: &str = "DUPLICATE_SAME_OWNER";
    pub const DUPLICATE_OTHER_OWNER: &str = "DUPLICATE_OTHER_OWNER";
    pub const DUPLICATE_IMAGE: &str = "DUPLICATE_IMAGE";
    pub const DUPLICATE_VIN: &str = "DUPLICATE_VIN";
    pub const DUPLICATE_IMEI: &str = "DUPLICATE_IMEI";
    pub const DUPLICATE_COORDINATES: &str = "DUPLICATE_COORDINATES";
    pub const PRICE_LOW: &str = "PRICE_LOW";
    pub const PRICE_HIGH: &str = "PRICE_HIGH";
    pub const VELOCITY_CATEGORY: &str = "VELOCITY_CATEGORY";
    pub const VELOCITY_DAILY: &str = "VELOCITY_DAILY";
    pub const VELOCITY_NEW_ACCOUNT: &str = "VELOCITY_NEW_ACCOUNT";
    pub const VERIFICATION_REQUIRED: &str = "VERIFICATION_REQUIRED";
    pub const TICKET_ABOVE_FACE_VALUE: &str = "TICKET_ABOVE_FACE_VALUE";
    pub const TICKET_FACE_VALUE_MISSING: &str = "TICKET_FACE_VALUE_MISSING";
    pub const SELLER_STRIKES: &str = "SELLER_STRIKES";
    pub const SELLER_LIMITED: &str = "SELLER_LIMITED";
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_strongest_action_wins() {
        assert_eq!(outcome_of(&[]), Outcome::Pass);
        let flag = Flag::plain("A", Outcome::Flag);
        let reject = Flag::plain("B", Outcome::Reject);
        assert_eq!(outcome_of(&[flag.clone()]), Outcome::Flag);
        assert_eq!(outcome_of(&[flag, reject]), Outcome::Reject);
    }

    #[test]
    fn only_flag_and_reject_are_rule_actions() {
        assert_eq!(Outcome::from_action("FLAG"), Some(Outcome::Flag));
        assert_eq!(Outcome::from_action("REJECT"), Some(Outcome::Reject));
        assert_eq!(Outcome::from_action("ALLOW"), None);
    }
}
