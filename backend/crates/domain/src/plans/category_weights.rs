pub const DEFAULT_WEIGHT: i64 = 100;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LimitRule {
    pub category_id: String,
    pub path: String,
    pub weight: i64,
    pub active_limit: Option<i32>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Violation {
    Category { category_id: String, limit: i64, used: i64, weight: i64 },
    Total { used: i64, weight: i64 },
}

pub fn covers(rule_path: &str, path: &str) -> bool {
    path == rule_path || (path.len() > rule_path.len() && path.starts_with(rule_path) && path.as_bytes()[rule_path.len()] == b'/')
}

pub fn weight_of(rules: &[LimitRule], path: Option<&str>) -> i64 {
    let Some(path) = path else { return DEFAULT_WEIGHT };
    rules
        .iter()
        .filter(|rule| covers(&rule.path, path))
        .max_by_key(|rule| rule.path.len())
        .map_or(DEFAULT_WEIGHT, |rule| rule.weight)
}

pub fn weighted_total(rules: &[LimitRule], active: &[Option<String>]) -> i64 {
    active.iter().map(|path| weight_of(rules, path.as_deref())).sum()
}

pub fn weighted_within(rules: &[LimitRule], active: &[Option<String>], subtree: &str) -> i64 {
    active
        .iter()
        .filter_map(|path| path.as_deref())
        .filter(|path| covers(subtree, path))
        .map(|path| weight_of(rules, Some(path)))
        .sum()
}

pub fn evaluate(rules: &[LimitRule], active: &[Option<String>], new_path: Option<&str>, total_limit: i64) -> Option<Violation> {
    let weight = weight_of(rules, new_path);
    if let Some(path) = new_path {
        for rule in rules.iter().filter(|rule| covers(&rule.path, path)) {
            let Some(limit) = rule.active_limit else { continue };
            let cap = i64::from(limit) * DEFAULT_WEIGHT;
            let used = weighted_within(rules, active, &rule.path);
            if used + weight > cap {
                return Some(Violation::Category { category_id: rule.category_id.clone(), limit: i64::from(limit), used, weight });
            }
        }
    }
    let used = weighted_total(rules, active);
    if used + weight > total_limit * DEFAULT_WEIGHT {
        return Some(Violation::Total { used, weight });
    }
    None
}

pub fn to_units(hundredths: i64) -> f64 {
    hundredths as f64 / 100.0
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rule(id: &str, path: &str, weight: i64, limit: Option<i32>) -> LimitRule {
        LimitRule { category_id: id.into(), path: path.into(), weight, active_limit: limit }
    }

    fn paths(values: &[&str]) -> Vec<Option<String>> {
        values.iter().map(|value| Some((*value).to_string())).collect()
    }

    #[test]
    fn covers_matches_whole_segments_only() {
        assert!(covers("vehicles", "vehicles"));
        assert!(covers("vehicles", "vehicles/cars"));
        assert!(!covers("vehicles", "vehicles-parts/x"));
        assert!(!covers("vehicles/cars", "vehicles"));
    }

    #[test]
    fn the_deepest_rule_gives_the_weight() {
        let rules = vec![rule("a", "vehicles", 200, None), rule("b", "vehicles/cars", 150, None)];
        assert_eq!(weight_of(&rules, Some("vehicles/cars/sedans")), 150);
        assert_eq!(weight_of(&rules, Some("vehicles/motorcycles")), 200);
        assert_eq!(weight_of(&rules, Some("jobs")), DEFAULT_WEIGHT);
        assert_eq!(weight_of(&rules, None), DEFAULT_WEIGHT);
    }

    #[test]
    fn the_total_cap_counts_weights() {
        let rules = vec![rule("a", "parts", 50, None)];
        let active = paths(&["parts", "parts"]);
        assert_eq!(evaluate(&rules, &active, Some("parts"), 2), None);
        let full = paths(&["parts", "parts", "parts"]);
        assert!(matches!(evaluate(&rules, &full, Some("jobs"), 2), Some(Violation::Total { .. })));
        assert_eq!(evaluate(&rules, &full, Some("parts"), 2), None);
    }

    #[test]
    fn a_category_cap_applies_to_its_subtree_only() {
        let rules = vec![rule("jobs", "jobs", 100, Some(1))];
        let active = paths(&["jobs/vacancies"]);
        let violation = evaluate(&rules, &active, Some("jobs/gigs"), 10);
        assert_eq!(
            violation,
            Some(Violation::Category { category_id: "jobs".into(), limit: 1, used: 100, weight: 100 })
        );
        assert_eq!(evaluate(&rules, &active, Some("vehicles/cars"), 10), None);
    }

    #[test]
    fn a_heavy_weight_can_exceed_a_large_total() {
        let rules = vec![rule("v", "vehicles", 300, None)];
        let active = paths(&["vehicles/cars"]);
        assert!(matches!(evaluate(&rules, &active, Some("vehicles/cars"), 5), Some(Violation::Total { used: 300, weight: 300 })));
        assert_eq!(evaluate(&rules, &active, Some("jobs"), 5), None);
    }

    #[test]
    fn unmapped_listings_weigh_one_and_ignore_category_caps() {
        let rules = vec![rule("jobs", "jobs", 100, Some(0))];
        assert_eq!(evaluate(&rules, &[None], None, 2), None);
        assert!(matches!(evaluate(&rules, &[None, None], None, 2), Some(Violation::Total { .. })));
    }
}
