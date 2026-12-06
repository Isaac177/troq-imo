use kernel::error::Result;
use sqlx::PgConnection;

const FILE_COLUMNS: [&str; 5] = ["storage_key", "image_key", "logo_key", "avatar_key", "cv_storage_key"];

#[derive(Debug, Clone)]
pub struct Edge {
    pub child_table: String,
    pub child_column: String,
    pub parent_table: String,
    pub parent_column: String,
    pub action: String,
}

pub async fn load_edges(conn: &mut PgConnection) -> Result<Vec<Edge>> {
    let rows: Vec<(String, String, String, String, String)> = sqlx::query_as(
        r#"SELECT cl.relname::text, ca.attname::text, pl.relname::text, pa.attname::text, c.confdeltype::text
           FROM pg_constraint c
           JOIN pg_class cl ON cl.oid = c.conrelid
           JOIN pg_class pl ON pl.oid = c.confrelid
           JOIN pg_namespace n ON n.oid = cl.relnamespace
           JOIN pg_attribute ca ON ca.attrelid = c.conrelid AND ca.attnum = c.conkey[1]
           JOIN pg_attribute pa ON pa.attrelid = c.confrelid AND pa.attnum = c.confkey[1]
           WHERE c.contype = 'f' AND array_length(c.conkey, 1) = 1 AND n.nspname = current_schema()"#,
    )
    .fetch_all(&mut *conn)
    .await?;
    Ok(rows
        .into_iter()
        .map(|(child_table, child_column, parent_table, parent_column, action)| Edge { child_table, child_column, parent_table, parent_column, action })
        .collect())
}

pub async fn load_file_columns(conn: &mut PgConnection) -> Result<Vec<(String, String)>> {
    let columns: Vec<String> = FILE_COLUMNS.iter().map(|name| (*name).to_owned()).collect();
    Ok(sqlx::query_as(
        "SELECT table_name::text, column_name::text FROM information_schema.columns WHERE table_schema = current_schema() AND column_name = ANY($1)",
    )
    .bind(columns)
    .fetch_all(&mut *conn)
    .await?)
}

pub fn quote(identifier: &str) -> String {
    format!("\"{}\"", identifier.replace('"', "\"\""))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn identifiers_are_quoted_and_escaped() {
        assert_eq!(quote("owners"), "\"owners\"");
        assert_eq!(quote("operatorId"), "\"operatorId\"");
        assert_eq!(quote("a\"b"), "\"a\"\"b\"");
    }
}
