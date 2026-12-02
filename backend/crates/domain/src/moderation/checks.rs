use std::collections::HashMap;

use serde_json::{json, Value};

use super::queries::{Facts, TextRow, TrustRow};
use super::rules::{PriceRule, RuleSet, TicketRule, VerificationRule};
use super::text::{contains_phrase, has_link, has_phone};
use super::types::{codes, Flag, Outcome};

pub fn verification_rank(level: &str) -> i32 {
    match level {
        "PHONE" => 1,
        "ID" => 2,
        "BUSINESS" => 3,
        _ => 0,
    }
}

fn required_rank(requirement: &str) -> Option<i32> {
    match requirement {
        "PHONE_VERIFIED" => Some(1),
        "ID_VERIFIED" | "PROPERTY_VERIFIED" => Some(2),
        "BUSINESS_VERIFIED" => Some(3),
        _ => None,
    }
}

pub fn text_flags(rules: &RuleSet, texts: &[TextRow]) -> Vec<Flag> {
    let mut flags = Vec::new();
    for word in &rules.banned {
        let hit = texts
            .iter()
            .filter(|row| row.locale == word.locale)
            .any(|row| contains_phrase(&row.title, &word.phrase) || contains_phrase(&row.description, &word.phrase));
        if hit {
            flags.push(Flag::new(codes::BANNED_WORD, word.action, json!({ "phrase": word.phrase, "locale": word.locale })));
        }
    }
    let joined: Vec<String> = texts.iter().flat_map(|row| [row.title.clone(), row.description.clone()]).collect();
    if let Some(action) = rules.phone {
        if joined.iter().any(|text| has_phone(text)) {
            flags.push(Flag::plain(codes::CONTACT_PHONE, action));
        }
    }
    if let Some(action) = rules.link {
        if joined.iter().any(|text| has_link(text)) {
            flags.push(Flag::plain(codes::CONTACT_LINK, action));
        }
    }
    flags
}

pub fn price_flag(rule: &PriceRule, price: Option<i64>, median: Option<f64>) -> Option<Flag> {
    let (price, median) = (price? as f64, median?);
    if median <= 0.0 || price <= 0.0 {
        return None;
    }
    let ratio = price / median;
    let params = json!({ "median": median.round() as i64, "price": price as i64 });
    if ratio < rule.low_ratio {
        return Some(Flag::new(codes::PRICE_LOW, rule.action, params));
    }
    if ratio > rule.high_ratio {
        return Some(Flag::new(codes::PRICE_HIGH, rule.action, params));
    }
    None
}

pub fn ticket_flag(rule: &TicketRule, price: Option<i64>, attributes: &Value) -> Option<Flag> {
    let face = attributes.get("face_value_cdf").and_then(Value::as_i64);
    let Some(face) = face else {
        return Some(Flag::plain(codes::TICKET_FACE_VALUE_MISSING, rule.action));
    };
    let price = price?;
    if price as f64 > face as f64 * rule.ratio {
        return Some(Flag::new(codes::TICKET_ABOVE_FACE_VALUE, rule.action, json!({ "faceValue": face, "price": price })));
    }
    None
}

pub fn verification_flags(rules: &[VerificationRule], level: &str) -> Vec<Flag> {
    let have = verification_rank(level);
    rules
        .iter()
        .filter(|rule| required_rank(&rule.requirement).is_some_and(|need| have < need))
        .map(|rule| Flag::new(codes::VERIFICATION_REQUIRED, rule.action, json!({ "requirement": rule.requirement })))
        .collect()
}

pub fn seller_flags(trust: &TrustRow, settings: &HashMap<String, i64>) -> Vec<Flag> {
    let mut flags = Vec::new();
    if trust.limited {
        flags.push(Flag::plain(codes::SELLER_LIMITED, Outcome::Reject));
    }
    let flag_at = settings.get("strike_flag_at").copied().unwrap_or(2);
    if trust.active_strikes >= flag_at {
        flags.push(Flag::new(codes::SELLER_STRIKES, Outcome::Flag, json!({ "strikes": trust.active_strikes })));
    }
    flags
}

pub fn velocity_flags(rules: &RuleSet, facts: &Facts, settings: &HashMap<String, i64>, today_all: i64, today_category: i64) -> Vec<Flag> {
    let mut flags = Vec::new();
    let daily = settings.get("daily_post_limit").copied().unwrap_or(30);
    if today_all >= daily {
        flags.push(Flag::new(codes::VELOCITY_DAILY, Outcome::Flag, json!({ "max": daily })));
    }
    if let Some(rule) = &rules.per_day {
        if today_category >= rule.max {
            flags.push(Flag::new(codes::VELOCITY_CATEGORY, rule.action, json!({ "max": rule.max })));
        }
    }
    let new_days = settings.get("new_account_days").copied().unwrap_or(14);
    if let Some(rule) = &rules.new_account_per_day {
        if i64::from(facts.owner_age_days) < new_days && today_all >= rule.max {
            flags.push(Flag::new(codes::VELOCITY_NEW_ACCOUNT, rule.action, json!({ "max": rule.max })));
        }
    }
    flags
}

#[cfg(test)]
mod tests {
    use super::*;

    fn price_rule() -> PriceRule {
        PriceRule { low_ratio: 0.3, high_ratio: 3.0, action: Outcome::Flag }
    }

    #[test]
    fn price_outside_the_band_is_flagged() {
        assert_eq!(price_flag(&price_rule(), Some(100), Some(1000.0)).unwrap().code, codes::PRICE_LOW);
        assert_eq!(price_flag(&price_rule(), Some(5000), Some(1000.0)).unwrap().code, codes::PRICE_HIGH);
        assert!(price_flag(&price_rule(), Some(1200), Some(1000.0)).is_none());
        assert!(price_flag(&price_rule(), Some(1200), None).is_none());
    }

    #[test]
    fn ticket_above_face_value_is_flagged() {
        let rule = TicketRule { ratio: 1.0, action: Outcome::Reject };
        assert_eq!(ticket_flag(&rule, Some(60), &json!({ "face_value_cdf": 50 })).unwrap().code, codes::TICKET_ABOVE_FACE_VALUE);
        assert!(ticket_flag(&rule, Some(50), &json!({ "face_value_cdf": 50 })).is_none());
        assert_eq!(ticket_flag(&rule, Some(50), &json!({})).unwrap().code, codes::TICKET_FACE_VALUE_MISSING);
    }

    #[test]
    fn verification_rank_gates_requirements() {
        let rules = vec![VerificationRule { requirement: "ID_VERIFIED".into(), action: Outcome::Reject }];
        assert_eq!(verification_flags(&rules, "PHONE").len(), 1);
        assert!(verification_flags(&rules, "BUSINESS").is_empty());
    }

    #[test]
    fn limited_sellers_are_rejected_and_strikes_flagged() {
        let trust = TrustRow { verification_level: "NONE".into(), active_strikes: 2, limited: true };
        let flags = seller_flags(&trust, &HashMap::new());
        assert_eq!(flags.len(), 2);
        assert_eq!(flags[0].action, Outcome::Reject);
    }
}
