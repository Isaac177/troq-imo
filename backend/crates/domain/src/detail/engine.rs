use std::collections::BTreeMap;

use kernel::error::Result;
use kernel::paging::PageRequest;
use serde_json::Value;
use sqlx::PgPool;

pub struct Section {
    pub key: &'static str,
    pub select: &'static str,
    pub from: &'static str,
    pub order: &'static str,
}

pub fn find(sections: &'static [Section], key: &str) -> Option<&'static Section> {
    sections.iter().find(|section| section.key == key)
}

pub async fn rows(pool: &PgPool, section: &Section, id: &str, page: PageRequest) -> Result<(Value, i64)> {
    let sql = format!(
        "SELECT COALESCE(jsonb_agg(to_jsonb(r)), '[]'::jsonb) FROM (SELECT {} FROM {} ORDER BY {} LIMIT $2 OFFSET $3) r",
        section.select, section.from, section.order
    );
    let items: Value = sqlx::query_scalar(&sql).bind(id).bind(page.limit()).bind(page.offset()).fetch_one(pool).await?;
    let total = count(pool, section, id).await?;
    Ok((items, total))
}

async fn count(pool: &PgPool, section: &Section, id: &str) -> Result<i64> {
    let sql = format!("SELECT COUNT(*) FROM {}", section.from);
    Ok(sqlx::query_scalar(&sql).bind(id).fetch_one(pool).await?)
}

pub async fn scoped_rows(pool: &PgPool, section: &Section, id: &str, city: &str, page: PageRequest) -> Result<(Value, i64)> {
    let sql = format!(
        "SELECT COALESCE(jsonb_agg(to_jsonb(r)), '[]'::jsonb) FROM (SELECT {} FROM {} ORDER BY {} LIMIT $3 OFFSET $4) r",
        section.select, section.from, section.order
    );
    let items: Value = sqlx::query_scalar(&sql).bind(id).bind(city).bind(page.limit()).bind(page.offset()).fetch_one(pool).await?;
    Ok((items, scoped_count(pool, section, id, city).await?))
}

async fn scoped_count(pool: &PgPool, section: &Section, id: &str, city: &str) -> Result<i64> {
    let sql = format!("SELECT COUNT(*) FROM {}", section.from);
    Ok(sqlx::query_scalar(&sql).bind(id).bind(city).fetch_one(pool).await?)
}

pub async fn scoped_counts(pool: &PgPool, sections: &[Section], id: &str, city: &str) -> Result<BTreeMap<String, i64>> {
    let mut result = BTreeMap::new();
    for section in sections {
        result.insert(section.key.to_owned(), scoped_count(pool, section, id, city).await?);
    }
    Ok(result)
}

pub async fn counts(pool: &PgPool, sections: &[Section], id: &str) -> Result<BTreeMap<String, i64>> {
    let mut result = BTreeMap::new();
    for section in sections {
        result.insert(section.key.to_owned(), count(pool, section, id).await?);
    }
    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::*;

    static SECTIONS: [Section; 2] = [
        Section { key: "a", select: "1", from: "t", order: "1" },
        Section { key: "b", select: "1", from: "t", order: "1" },
    ];

    #[test]
    fn sections_are_found_by_key() {
        assert!(find(&SECTIONS, "b").is_some());
        assert!(find(&SECTIONS, "c").is_none());
    }
}
