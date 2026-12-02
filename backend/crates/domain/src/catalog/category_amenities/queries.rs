use kernel::error::Result;
use sqlx::PgPool;

use super::types::{AmenityChoice, AmenityGroupChoice};

#[derive(sqlx::FromRow)]
struct ChoiceRow {
    group_code: String,
    group_name_en: String,
    group_name_fr: String,
    code: String,
    name_en: String,
    name_fr: String,
    icon: String,
}

pub async fn effective(pool: &PgPool, chain_ids: &[String]) -> Result<Option<(String, Vec<String>)>> {
    let rows: Vec<(String, String)> = sqlx::query_as(
        r#"SELECT ca.category_id, ca.amenity_code
           FROM category_amenities ca
           JOIN categories c ON c.id = ca.category_id
           WHERE ca.category_id = ANY($1)
           ORDER BY c.level DESC, ca.amenity_code"#,
    )
    .bind(chain_ids)
    .fetch_all(pool)
    .await?;
    let Some(first) = rows.first().map(|row| row.0.clone()) else {
        return Ok(None);
    };
    let codes = rows.into_iter().filter(|row| row.0 == first).map(|row| row.1).collect();
    Ok(Some((first, codes)))
}

pub async fn own(pool: &PgPool, category_id: &str) -> Result<Vec<String>> {
    Ok(sqlx::query_scalar("SELECT amenity_code FROM category_amenities WHERE category_id = $1 ORDER BY amenity_code")
        .bind(category_id)
        .fetch_all(pool)
        .await?)
}

pub async fn chain_ids(pool: &PgPool, category_id: &str) -> Result<Vec<String>> {
    Ok(sqlx::query_scalar(
        r#"SELECT a.id FROM categories c
           JOIN categories a ON a.path = c.path OR c.path LIKE a.path || '/%'
           WHERE c.id = $1 ORDER BY a.level"#,
    )
    .bind(category_id)
    .fetch_all(pool)
    .await?)
}

pub async fn count_known(pool: &PgPool, codes: &[String]) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT COUNT(*) FROM property_amenities WHERE code = ANY($1) AND active")
        .bind(codes)
        .fetch_one(pool)
        .await?)
}

pub async fn choices(pool: &PgPool) -> Result<Vec<AmenityGroupChoice>> {
    let rows = sqlx::query_as::<_, ChoiceRow>(
        r#"SELECT g.code AS group_code, g."nameEn" AS group_name_en, g."nameFr" AS group_name_fr,
                  a.code, a."nameEn" AS name_en, a."nameFr" AS name_fr, a.icon
           FROM property_amenities a
           JOIN property_amenity_groups g ON g.id = a.group_id
           WHERE a.active AND g.active
           ORDER BY g.sort_order, g.code, a.sort_order, a.code"#,
    )
    .fetch_all(pool)
    .await?;
    let mut groups: Vec<AmenityGroupChoice> = Vec::new();
    for row in rows {
        if groups.last().map(|group| group.code.as_str()) != Some(row.group_code.as_str()) {
            groups.push(AmenityGroupChoice {
                code: row.group_code.clone(),
                name_en: row.group_name_en.clone(),
                name_fr: row.group_name_fr.clone(),
                amenities: Vec::new(),
            });
        }
        if let Some(group) = groups.last_mut() {
            group.amenities.push(AmenityChoice { code: row.code, name_en: row.name_en, name_fr: row.name_fr, icon: row.icon });
        }
    }
    Ok(groups)
}
