use kernel::auth::Actor;
use kernel::error::Result;
use kernel::permissions::names::MODERATION_CATEGORY;
use sqlx::{PgConnection, Postgres, QueryBuilder};

pub async fn path_ids(conn: &mut PgConnection, category_id: &str) -> Result<Vec<String>> {
    Ok(sqlx::query_scalar::<_, String>(
        r#"WITH RECURSIVE chain AS (
               SELECT id, parent_id, level FROM categories WHERE id = $1
               UNION ALL
               SELECT p.id, p.parent_id, p.level FROM categories p JOIN chain c ON c.parent_id = p.id
           )
           SELECT id FROM chain ORDER BY level"#,
    )
    .bind(category_id)
    .fetch_all(&mut *conn)
    .await?)
}

pub async fn ensure_moderator(
    conn: &mut PgConnection,
    actor: &Actor,
    platform_permission: &str,
    category_id: Option<&str>,
) -> Result<()> {
    let platform = actor.require_platform(platform_permission);
    let Err(denied) = platform else { return Ok(()) };
    let Some(category_id) = category_id else { return Err(denied) };
    let ids = path_ids(conn, category_id).await?;
    let refs: Vec<&str> = ids.iter().map(String::as_str).collect();
    actor.require_category(MODERATION_CATEGORY, &refs).map_err(|_| denied)
}

#[derive(Debug, Clone, Default)]
pub struct ModerationScope {
    pub platform: bool,
    pub roots: Vec<String>,
}

impl ModerationScope {
    pub fn of(actor: &Actor, platform_permission: &str) -> Self {
        let platform = actor.require_platform(platform_permission).is_ok();
        let (category_platform, roots) = actor.scoped_categories(MODERATION_CATEGORY);
        Self { platform: platform || category_platform, roots }
    }

    pub fn is_empty(&self) -> bool {
        !self.platform && self.roots.is_empty()
    }

    pub fn restricted_roots(&self) -> Option<&[String]> {
        if self.platform {
            None
        } else {
            Some(&self.roots)
        }
    }
}

pub fn push_scope(builder: &mut QueryBuilder<'_, Postgres>, column: &str, scope: &ModerationScope) {
    if let Some(roots) = scope.restricted_roots() {
        builder
            .push(" AND EXISTS (SELECT 1 FROM categories sc JOIN categories scope_root ON scope_root.id = ANY(")
            .push_bind(roots.to_vec())
            .push(") WHERE sc.id = ")
            .push(column.to_string())
            .push(" AND (sc.path = scope_root.path OR sc.path LIKE scope_root.path || '/%'))");
    }
}

pub fn push_subtree(builder: &mut QueryBuilder<'_, Postgres>, column: &str, category_id: &str) {
    builder
        .push(format!(" AND {column} IN (SELECT s.id FROM categories s JOIN categories r ON r.id = "))
        .push_bind(category_id.to_string())
        .push(" WHERE s.path = r.path OR s.path LIKE r.path || '/%')");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn platform_scope_is_unrestricted() {
        let scope = ModerationScope { platform: true, roots: vec!["cat-a".to_string()] };
        assert!(!scope.is_empty());
        assert!(scope.restricted_roots().is_none());
    }

    #[test]
    fn category_scope_is_limited_to_its_roots() {
        let scope = ModerationScope { platform: false, roots: vec!["cat-a".to_string()] };
        assert!(!scope.is_empty());
        assert_eq!(scope.restricted_roots(), Some(&["cat-a".to_string()][..]));
    }

    #[test]
    fn no_grant_means_no_access() {
        assert!(ModerationScope::default().is_empty());
    }

    #[test]
    fn scope_clause_is_added_only_when_restricted() {
        let mut open = QueryBuilder::<Postgres>::new("SELECT 1 FROM listings o WHERE true");
        push_scope(&mut open, "o.category_id", &ModerationScope { platform: true, roots: Vec::new() });
        assert_eq!(open.sql(), "SELECT 1 FROM listings o WHERE true");
        let mut closed = QueryBuilder::<Postgres>::new("SELECT 1 FROM listings o WHERE true");
        push_scope(&mut closed, "o.category_id", &ModerationScope { platform: false, roots: vec!["cat-a".into()] });
        assert!(closed.sql().contains("scope_root.id = ANY($1)"));
        assert!(closed.sql().contains("sc.id = o.category_id"));
    }
}
