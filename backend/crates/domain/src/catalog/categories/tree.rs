use std::collections::HashMap;

use super::row::CategoryRow;
use super::types::CategoryNode;
use crate::catalog::locale::pick_or_empty;

pub struct TreeInput<'a> {
    pub rows: &'a [CategoryRow],
    pub names: &'a HashMap<String, HashMap<String, String>>,
    pub short_names: &'a HashMap<String, HashMap<String, String>>,
    pub counts: &'a HashMap<String, i64>,
    pub lang: &'a str,
}

pub fn build(input: &TreeInput) -> Vec<CategoryNode> {
    let mut children: HashMap<Option<&str>, Vec<&CategoryRow>> = HashMap::new();
    for row in input.rows {
        children.entry(row.parent_id.as_deref()).or_default().push(row);
    }
    nodes(input, &children, None)
}

fn nodes(input: &TreeInput, children: &HashMap<Option<&str>, Vec<&CategoryRow>>, parent: Option<&str>) -> Vec<CategoryNode> {
    let Some(rows) = children.get(&parent) else { return Vec::new() };
    rows.iter()
        .map(|row| {
            let nested = nodes(input, children, Some(row.id.as_str()));
            let own = input.counts.get(&row.id).copied().unwrap_or(0);
            let listing_count = own + nested.iter().map(|node| node.listing_count).sum::<i64>();
            CategoryNode {
                id: row.id.clone(),
                parent_id: row.parent_id.clone(),
                slug: row.slug.clone(),
                path: row.path.clone(),
                level: row.level,
                icon: row.icon.clone(),
                position: row.position,
                name: input.names.get(&row.id).map(|names| pick_or_empty(names, input.lang)).unwrap_or_default(),
                short_name: input
                    .short_names
                    .get(&row.id)
                    .map(|names| pick_or_empty(names, input.lang))
                    .filter(|name| !name.is_empty()),
                listing_count,
                image_url: None,
                children: nested,
            }
        })
        .collect()
}

pub fn subtree(nodes: Vec<CategoryNode>, parent_id: &str) -> Option<Vec<CategoryNode>> {
    for node in nodes {
        if node.id == parent_id {
            return Some(node.children);
        }
        if let Some(found) = subtree(node.children, parent_id) {
            return Some(found);
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(id: &str, parent: Option<&str>, level: i16, position: i32) -> CategoryRow {
        CategoryRow {
            id: id.into(),
            parent_id: parent.map(str::to_string),
            slug: id.into(),
            level,
            path: id.into(),
            position,
            icon: "Tag".into(),
            status: "ACTIVE".into(),
            listing_types: None,
            price_models: None,
            price_periods: None,
            expiry_days: None,
            photos_min: None,
            photos_max: None,
            moderation_level: None,
            contact_mode: None,
            seller_types: None,
            allows_wanted: None,
            vertical_modules: None,
            version: 1,
        }
    }

    fn names(pairs: &[(&str, &str, &str)]) -> HashMap<String, HashMap<String, String>> {
        let mut map: HashMap<String, HashMap<String, String>> = HashMap::new();
        for (id, locale, name) in pairs {
            map.entry(id.to_string()).or_default().insert(locale.to_string(), name.to_string());
        }
        map
    }

    #[test]
    fn children_follow_their_parent_and_counts_roll_up() {
        let rows = vec![row("a", None, 1, 10), row("b", None, 1, 20), row("a1", Some("a"), 2, 10), row("a2", Some("a"), 2, 20)];
        let names = names(&[("a", "en", "A"), ("a", "fr", "Aa"), ("b", "en", "B"), ("a1", "en", "A1"), ("a2", "en", "A2")]);
        let short = HashMap::new();
        let counts = HashMap::from([("a1".to_string(), 3), ("a2".to_string(), 4), ("b".to_string(), 1)]);
        let tree = build(&TreeInput { rows: &rows, names: &names, short_names: &short, counts: &counts, lang: "fr" });
        assert_eq!(tree.len(), 2);
        assert_eq!(tree[0].name, "Aa");
        assert_eq!(tree[0].listing_count, 7);
        assert_eq!(tree[0].children.iter().map(|node| node.id.as_str()).collect::<Vec<_>>(), vec!["a1", "a2"]);
        assert_eq!(tree[0].children[0].name, "A1");
        assert_eq!(tree[1].listing_count, 1);
    }

    #[test]
    fn a_child_whose_parent_is_missing_is_left_out() {
        let rows = vec![row("a", None, 1, 10), row("orphan", Some("hidden"), 2, 10)];
        let names = HashMap::new();
        let tree = build(&TreeInput { rows: &rows, names: &names, short_names: &names, counts: &HashMap::new(), lang: "en" });
        assert_eq!(tree.len(), 1);
        assert!(tree[0].children.is_empty());
    }

    #[test]
    fn subtree_returns_the_children_of_the_requested_node() {
        let rows = vec![row("a", None, 1, 10), row("a1", Some("a"), 2, 10), row("a11", Some("a1"), 3, 10)];
        let empty = HashMap::new();
        let tree = build(&TreeInput { rows: &rows, names: &empty, short_names: &empty, counts: &HashMap::new(), lang: "en" });
        let found = subtree(tree, "a1").unwrap();
        assert_eq!(found.len(), 1);
        assert_eq!(found[0].id, "a11");
    }
}
