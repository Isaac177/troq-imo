use kernel::error::Result;

use super::row::CategoryRow;
use super::validators;
use crate::catalog::schema::chain::{effective_rules, ChainRow};

fn is_ancestor_or_self(candidate: &CategoryRow, row: &CategoryRow) -> bool {
    row.path == candidate.path || row.path.starts_with(&format!("{}/", candidate.path))
}

pub fn check_rows(rows: &[CategoryRow]) -> Result<()> {
    let mut ordered: Vec<&CategoryRow> = rows.iter().collect();
    ordered.sort_by_key(|row| row.level);
    for row in &ordered {
        let chain: Vec<ChainRow> = ordered
            .iter()
            .filter(|candidate| is_ancestor_or_self(candidate, row))
            .map(|candidate| candidate.chain_row())
            .collect();
        let root_slug = row.path.split('/').next().unwrap_or_default();
        validators::effective(&effective_rules(&chain)?, root_slug)?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(id: &str, parent: Option<&str>, path: &str, listing: Option<&[&str]>, wanted: Option<bool>) -> CategoryRow {
        let root = parent.is_none();
        CategoryRow {
            id: id.into(),
            parent_id: parent.map(str::to_string),
            slug: id.into(),
            level: path.split('/').count() as i16,
            path: path.into(),
            position: 10,
            icon: "Tag".into(),
            status: "ACTIVE".into(),
            listing_types: listing.map(|items| items.iter().map(|item| item.to_string()).collect()),
            price_models: root.then(|| vec!["FIXED".to_string()]),
            price_periods: root.then(|| vec!["ONE_TIME".to_string()]),
            expiry_days: root.then_some(30),
            photos_min: root.then_some(0),
            photos_max: root.then_some(5),
            moderation_level: root.then(|| "LIGHT".to_string()),
            contact_mode: root.then(|| "REVEAL".to_string()),
            seller_types: root.then(|| vec!["INDIVIDUAL".to_string()]),
            allows_wanted: wanted,
            vertical_modules: root.then(Vec::new),
            version: 1,
        }
    }

    #[test]
    fn a_consistent_subtree_passes() {
        let rows = vec![
            row("a", None, "a", Some(&["SELL", "WANTED"]), Some(true)),
            row("a1", Some("a"), "a/a1", None, None),
            row("a2", Some("a"), "a/a2", Some(&["SELL"]), Some(false)),
        ];
        assert!(check_rows(&rows).is_ok());
    }

    #[test]
    fn changing_a_parent_is_rejected_when_an_inheriting_child_breaks() {
        let rows = vec![row("a", None, "a", Some(&["SELL"]), Some(true)), row("a1", Some("a"), "a/a1", None, None)];
        assert!(check_rows(&rows).is_err());
    }

    #[test]
    fn short_stays_are_rejected_outside_the_travel_root() {
        let rows = vec![row("a", None, "a", Some(&["SELL"]), Some(false)), row("a1", Some("a"), "a/a1", Some(&["RENT_SHORT"]), Some(false))];
        assert!(check_rows(&rows).is_err());
        let travel = vec![row("t", None, "travel-stays", Some(&["RENT_SHORT"]), Some(false))];
        assert!(check_rows(&travel).is_ok());
    }
}
