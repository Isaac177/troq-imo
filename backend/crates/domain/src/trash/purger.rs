use std::collections::{BTreeMap, HashMap, HashSet};

use futures::future::BoxFuture;
use kernel::error::Result;
use sqlx::PgConnection;

use super::graph::{load_edges, load_file_columns, quote, Edge};

pub struct Purger {
    edges: Vec<Edge>,
    file_columns: HashMap<String, Vec<String>>,
    seen: HashMap<(String, String), HashSet<String>>,
    pub counts: BTreeMap<String, i64>,
    pub files: Vec<String>,
}

fn follows(action: &str) -> bool {
    action != "n" && action != "d"
}

impl Purger {
    pub async fn load(conn: &mut PgConnection) -> Result<Self> {
        let edges = load_edges(conn).await?;
        let mut file_columns: HashMap<String, Vec<String>> = HashMap::new();
        for (table, column) in load_file_columns(conn).await? {
            file_columns.entry(table).or_default().push(column);
        }
        Ok(Self { edges, file_columns, seen: HashMap::new(), counts: BTreeMap::new(), files: Vec::new() })
    }

    pub async fn purge(&mut self, conn: &mut PgConnection, table: &str, column: &str, ids: Vec<String>) -> Result<()> {
        self.rows(conn, table.to_owned(), column.to_owned(), ids).await
    }

    fn fresh(&mut self, table: &str, column: &str, ids: Vec<String>) -> Vec<String> {
        let known = self.seen.entry((table.to_owned(), column.to_owned())).or_default();
        ids.into_iter().filter(|id| known.insert(id.clone())).collect()
    }

    fn rows<'a>(&'a mut self, conn: &'a mut PgConnection, table: String, column: String, ids: Vec<String>) -> BoxFuture<'a, Result<()>> {
        Box::pin(async move {
            let fresh = self.fresh(&table, &column, ids);
            if fresh.is_empty() {
                return Ok(());
            }
            let children: Vec<Edge> = self.edges.iter().filter(|edge| edge.parent_table == table && follows(&edge.action)).cloned().collect();
            let mut parent_columns: Vec<String> = children.iter().map(|edge| edge.parent_column.clone()).collect();
            parent_columns.sort();
            parent_columns.dedup();
            for parent_column in parent_columns {
                let sql = format!(
                    "SELECT DISTINCT {pc}::text FROM {t} WHERE {c}::text = ANY($1) AND {pc} IS NOT NULL",
                    pc = quote(&parent_column),
                    t = quote(&table),
                    c = quote(&column)
                );
                let values: Vec<String> = sqlx::query_scalar(&sql).bind(&fresh).fetch_all(&mut *conn).await?;
                if values.is_empty() {
                    continue;
                }
                for edge in children.iter().filter(|edge| edge.parent_column == parent_column) {
                    self.rows(&mut *conn, edge.child_table.clone(), edge.child_column.clone(), values.clone()).await?;
                }
            }
            self.collect_files(&mut *conn, &table, &column, &fresh).await?;
            let sql = format!("DELETE FROM {} WHERE {}::text = ANY($1)", quote(&table), quote(&column));
            let done = sqlx::query(&sql).bind(&fresh).execute(&mut *conn).await?.rows_affected();
            if done > 0 {
                *self.counts.entry(table).or_default() += done as i64;
            }
            Ok(())
        })
    }

    async fn collect_files(&mut self, conn: &mut PgConnection, table: &str, column: &str, ids: &[String]) -> Result<()> {
        let Some(columns) = self.file_columns.get(table).cloned() else {
            return Ok(());
        };
        for file_column in columns {
            let sql = format!(
                "SELECT {f}::text FROM {t} WHERE {c}::text = ANY($1) AND {f} IS NOT NULL",
                f = quote(&file_column),
                t = quote(table),
                c = quote(column)
            );
            let keys: Vec<String> = sqlx::query_scalar(&sql).bind(ids).fetch_all(&mut *conn).await?;
            self.files.extend(keys);
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn purger() -> Purger {
        Purger { edges: Vec::new(), file_columns: HashMap::new(), seen: HashMap::new(), counts: BTreeMap::new(), files: Vec::new() }
    }

    #[test]
    fn rows_are_visited_once_per_table_and_column() {
        let mut purger = purger();
        assert_eq!(purger.fresh("a", "id", vec!["1".into(), "2".into()]).len(), 2);
        assert_eq!(purger.fresh("a", "id", vec!["2".into(), "3".into()]), vec!["3".to_string()]);
        assert_eq!(purger.fresh("a", "other", vec!["2".into()]).len(), 1);
    }

    #[test]
    fn set_null_and_default_references_are_left_to_the_database() {
        assert!(follows("a"));
        assert!(follows("c"));
        assert!(follows("r"));
        assert!(!follows("n"));
        assert!(!follows("d"));
    }
}
