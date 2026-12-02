use std::collections::{BTreeSet, HashMap};

use kernel::error::Result;

use super::types::ImportOptionRow;
use super::validators::invalid;

#[derive(Clone, Copy, PartialEq)]
enum Mark {
    Visiting,
    Done,
}

pub fn order(rows: &[ImportOptionRow], same_set: bool) -> Result<Vec<usize>> {
    if !same_set {
        return Ok((0..rows.len()).collect());
    }
    let index: HashMap<&str, usize> = rows.iter().enumerate().map(|(position, row)| (row.code.as_str(), position)).collect();
    let mut marks: HashMap<usize, Mark> = HashMap::new();
    let mut sorted = Vec::with_capacity(rows.len());
    for start in 0..rows.len() {
        visit(start, rows, &index, &mut marks, &mut sorted)?;
    }
    Ok(sorted)
}

fn visit(
    at: usize,
    rows: &[ImportOptionRow],
    index: &HashMap<&str, usize>,
    marks: &mut HashMap<usize, Mark>,
    sorted: &mut Vec<usize>,
) -> Result<()> {
    match marks.get(&at) {
        Some(Mark::Done) => return Ok(()),
        Some(Mark::Visiting) => return Err(invalid("parentCode")),
        None => {}
    }
    marks.insert(at, Mark::Visiting);
    if let Some(parent) = rows[at].parent_code.as_deref().and_then(|code| index.get(code)) {
        visit(*parent, rows, index, marks, sorted)?;
    }
    marks.insert(at, Mark::Done);
    sorted.push(at);
    Ok(())
}

pub fn outside_parents(rows: &[ImportOptionRow], same_set: bool) -> Vec<String> {
    let in_batch: BTreeSet<&str> = if same_set { rows.iter().map(|row| row.code.as_str()).collect() } else { BTreeSet::new() };
    rows.iter()
        .filter_map(|row| row.parent_code.as_deref())
        .filter(|parent| !in_batch.contains(parent))
        .map(str::to_string)
        .collect::<BTreeSet<_>>()
        .into_iter()
        .collect()
}

#[cfg(test)]
mod tests {
    use std::collections::HashMap;

    use super::*;

    fn row(code: &str, parent: Option<&str>) -> ImportOptionRow {
        ImportOptionRow { code: code.into(), parent_code: parent.map(str::to_string), position: None, meta: None, labels: HashMap::new() }
    }

    fn codes(rows: &[ImportOptionRow], order: Vec<usize>) -> Vec<&str> {
        order.into_iter().map(|index| rows[index].code.as_str()).collect()
    }

    #[test]
    fn parents_come_before_children_inside_one_set() {
        let rows = vec![row("child", Some("parent")), row("parent", None), row("grandchild", Some("child"))];
        let sorted = order(&rows, true).unwrap();
        assert_eq!(codes(&rows, sorted), vec!["parent", "child", "grandchild"]);
    }

    #[test]
    fn rows_keep_their_order_when_parents_live_in_another_set() {
        let rows = vec![row("b", Some("x")), row("a", Some("y"))];
        assert_eq!(order(&rows, false).unwrap(), vec![0, 1]);
    }

    #[test]
    fn cycles_are_rejected() {
        let rows = vec![row("a", Some("b")), row("b", Some("a"))];
        assert!(order(&rows, true).is_err());
    }

    #[test]
    fn only_parents_missing_from_the_batch_need_a_database_lookup() {
        let rows = vec![row("a", Some("known")), row("b", Some("a")), row("c", Some("known"))];
        assert_eq!(outside_parents(&rows, true), vec!["known".to_string()]);
        assert_eq!(outside_parents(&rows, false), vec!["a".to_string(), "known".to_string()]);
    }
}
