use crate::catalog::rules::types::RuleRecord;

use super::text::normalize;
use super::types::Outcome;

#[derive(Debug, Clone, PartialEq)]
pub struct BannedWord {
    pub locale: String,
    pub phrase: String,
    pub action: Outcome,
}

#[derive(Debug, Clone, PartialEq)]
pub struct DuplicateRule {
    pub kind: String,
    pub action: Outcome,
}

#[derive(Debug, Clone, PartialEq)]
pub struct PriceRule {
    pub low_ratio: f64,
    pub high_ratio: f64,
    pub action: Outcome,
}

#[derive(Debug, Clone, PartialEq)]
pub struct VelocityRule {
    pub max: i64,
    pub action: Outcome,
}

#[derive(Debug, Clone, PartialEq)]
pub struct VerificationRule {
    pub requirement: String,
    pub action: Outcome,
}

#[derive(Debug, Clone, PartialEq)]
pub struct TicketRule {
    pub ratio: f64,
    pub action: Outcome,
}

#[derive(Debug, Clone, Default, PartialEq)]
pub struct RuleSet {
    pub banned: Vec<BannedWord>,
    pub phone: Option<Outcome>,
    pub link: Option<Outcome>,
    pub duplicates: Vec<DuplicateRule>,
    pub price: Option<PriceRule>,
    pub per_day: Option<VelocityRule>,
    pub new_account_per_day: Option<VelocityRule>,
    pub verification: Vec<VerificationRule>,
    pub ticket: Option<TicketRule>,
}

impl RuleSet {
    pub fn from_records(records: &[RuleRecord]) -> Self {
        let mut set = Self::default();
        for record in records {
            let Some(action) = Outcome::from_action(&record.action) else { continue };
            let value = record.value_text.as_deref().unwrap_or_default();
            match record.rule_type.as_str() {
                "BANNED_WORD" => {
                    if let Some(locale) = record.locale.as_deref() {
                        let phrase = normalize(value);
                        if !phrase.is_empty() {
                            set.banned.push(BannedWord { locale: locale.to_string(), phrase, action });
                        }
                    }
                }
                "CONTACT_IN_TEXT" => match value {
                    "PHONE" => set.phone = Some(action),
                    "LINK" => set.link = Some(action),
                    _ => {}
                },
                "DUPLICATE_CHECK" => set.duplicates.push(DuplicateRule { kind: value.to_string(), action }),
                "PRICE_ANOMALY" => {
                    if let (Some(low), Some(high)) = (record.min_value, record.max_value) {
                        set.price = Some(PriceRule { low_ratio: low, high_ratio: high, action });
                    }
                }
                "POSTING_VELOCITY" => {
                    let Some(max) = record.max_value else { continue };
                    let rule = VelocityRule { max: max as i64, action };
                    match value {
                        "PER_DAY" => set.per_day = Some(rule),
                        "NEW_ACCOUNT_PER_DAY" => set.new_account_per_day = Some(rule),
                        _ => {}
                    }
                }
                "VERIFICATION_REQUIRED" => {
                    set.verification.push(VerificationRule { requirement: value.to_string(), action });
                }
                "TICKET_FACE_VALUE" => {
                    if let Some(ratio) = record.max_value {
                        set.ticket = Some(TicketRule { ratio, action });
                    }
                }
                _ => {}
            }
        }
        set
    }

    pub fn has_duplicate(&self, kind: &str) -> Option<Outcome> {
        self.duplicates.iter().find(|rule| rule.kind == kind).map(|rule| rule.action)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn record(rule_type: &str, locale: Option<&str>, value: Option<&str>, min: Option<f64>, max: Option<f64>, action: &str) -> RuleRecord {
        RuleRecord {
            id: "r".into(),
            category_id: "c".into(),
            rule_type: rule_type.into(),
            locale: locale.map(String::from),
            value_text: value.map(String::from),
            min_value: min,
            max_value: max,
            action: action.into(),
            status: "ACTIVE".into(),
            position: 0,
        }
    }

    #[test]
    fn records_become_typed_rules() {
        let records = vec![
            record("BANNED_WORD", Some("fr"), Some("Payer d’abord"), None, None, "REJECT"),
            record("CONTACT_IN_TEXT", None, Some("PHONE"), None, None, "FLAG"),
            record("CONTACT_IN_TEXT", None, Some("LINK"), None, None, "REJECT"),
            record("DUPLICATE_CHECK", None, Some("VIN"), None, None, "FLAG"),
            record("PRICE_ANOMALY", None, None, Some(0.25), Some(4.0), "FLAG"),
            record("POSTING_VELOCITY", None, Some("PER_DAY"), None, Some(15.0), "FLAG"),
            record("POSTING_VELOCITY", None, Some("NEW_ACCOUNT_PER_DAY"), None, Some(3.0), "FLAG"),
            record("VERIFICATION_REQUIRED", None, Some("ID_VERIFIED"), None, None, "REJECT"),
            record("TICKET_FACE_VALUE", None, Some("FACE_VALUE_CAP"), None, Some(1.0), "REJECT"),
        ];
        let set = RuleSet::from_records(&records);
        assert_eq!(set.banned[0].phrase, "payer d abord");
        assert_eq!(set.banned[0].action, Outcome::Reject);
        assert_eq!(set.phone, Some(Outcome::Flag));
        assert_eq!(set.link, Some(Outcome::Reject));
        assert_eq!(set.has_duplicate("VIN"), Some(Outcome::Flag));
        assert_eq!(set.has_duplicate("IMEI"), None);
        assert_eq!(set.price.unwrap().high_ratio, 4.0);
        assert_eq!(set.per_day.unwrap().max, 15);
        assert_eq!(set.new_account_per_day.unwrap().max, 3);
        assert_eq!(set.verification[0].requirement, "ID_VERIFIED");
        assert_eq!(set.ticket.unwrap().ratio, 1.0);
    }

    #[test]
    fn allow_rules_and_unknown_types_are_skipped() {
        let records = vec![
            record("CONTACT_IN_TEXT", None, Some("LINK"), None, None, "ALLOW"),
            record("PROHIBITED_ITEM", None, Some("WEAPONS"), None, None, "REJECT"),
        ];
        assert_eq!(RuleSet::from_records(&records), RuleSet::default());
    }
}
