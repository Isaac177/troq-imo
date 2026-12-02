use std::collections::HashMap;

use super::types::RuleRecord;

type Key = (String, String, String);

fn key(record: &RuleRecord) -> Key {
    (record.rule_type.clone(), record.locale.clone().unwrap_or_default(), record.value_text.clone().unwrap_or_default())
}

pub fn effective(chain: &[(i16, Vec<RuleRecord>)]) -> Vec<RuleRecord> {
    let mut ordered: Vec<&(i16, Vec<RuleRecord>)> = chain.iter().collect();
    ordered.sort_by_key(|(depth, _)| *depth);
    let mut picked: HashMap<Key, RuleRecord> = HashMap::new();
    for (_, records) in ordered {
        for record in records.iter().filter(|record| record.status == "ACTIVE") {
            picked.insert(key(record), record.clone());
        }
    }
    let mut rules: Vec<RuleRecord> = picked.into_values().filter(|record| record.action != "ALLOW").collect();
    rules.sort_by(|a, b| (&a.rule_type, a.position, &a.id).cmp(&(&b.rule_type, b.position, &b.id)));
    rules
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rule(id: &str, rule_type: &str, value: &str, action: &str, status: &str) -> RuleRecord {
        RuleRecord {
            id: id.into(),
            category_id: "c".into(),
            rule_type: rule_type.into(),
            locale: Some("en".into()),
            value_text: Some(value.into()),
            min_value: None,
            max_value: None,
            action: action.into(),
            status: status.into(),
            position: 10,
        }
    }

    fn ids(rules: &[RuleRecord]) -> Vec<&str> {
        rules.iter().map(|rule| rule.id.as_str()).collect()
    }

    #[test]
    fn rules_accumulate_down_the_chain() {
        let chain = vec![
            (1, vec![rule("r1", "BANNED_WORD", "scam", "REJECT", "ACTIVE")]),
            (2, vec![rule("r2", "BANNED_WORD", "fraud", "FLAG", "ACTIVE")]),
        ];
        assert_eq!(ids(&effective(&chain)), vec!["r1", "r2"]);
    }

    #[test]
    fn a_deeper_rule_with_the_same_key_replaces_the_inherited_one() {
        let chain = vec![
            (1, vec![rule("r1", "BANNED_WORD", "scam", "REJECT", "ACTIVE")]),
            (2, vec![rule("r2", "BANNED_WORD", "scam", "FLAG", "ACTIVE")]),
        ];
        let rules = effective(&chain);
        assert_eq!(ids(&rules), vec!["r2"]);
        assert_eq!(rules[0].action, "FLAG");
    }

    #[test]
    fn allow_rules_cancel_the_inherited_rule_and_disabled_rules_are_ignored() {
        let chain = vec![
            (1, vec![rule("r1", "BANNED_WORD", "scam", "REJECT", "ACTIVE"), rule("r3", "PROHIBITED_ITEM", "gun", "REJECT", "DISABLED")]),
            (2, vec![rule("r2", "BANNED_WORD", "scam", "ALLOW", "ACTIVE")]),
        ];
        assert!(effective(&chain).is_empty());
    }
}
