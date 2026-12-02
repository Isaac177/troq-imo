use std::collections::HashMap;
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, Instant};

use kernel::error::Result;
use sqlx::PgPool;

const TTL: Duration = Duration::from_secs(30);

type Counts = Arc<HashMap<String, i64>>;

fn store() -> &'static Mutex<HashMap<String, (Instant, Counts, Counts)>> {
    static STORE: OnceLock<Mutex<HashMap<String, (Instant, Counts, Counts)>>> = OnceLock::new();
    STORE.get_or_init(|| Mutex::new(HashMap::new()))
}

async fn own(pool: &PgPool, city: &str) -> Result<HashMap<String, i64>> {
    let rows = sqlx::query_as::<_, (String, i64)>(
        r#"SELECT category_id, COUNT(*)::bigint FROM listing_search
           WHERE is_public AND city_id = $1 AND category_id IS NOT NULL AND listing_type IS DISTINCT FROM 'WANTED'
           GROUP BY category_id"#,
    )
    .bind(city)
    .fetch_all(pool)
    .await?;
    Ok(rows.into_iter().collect())
}

async fn rolled(pool: &PgPool, city: &str) -> Result<HashMap<String, i64>> {
    let rows = sqlx::query_as::<_, (String, i64)>(
        r#"WITH own AS (
               SELECT category_id, COUNT(*)::bigint AS total FROM listing_search
               WHERE is_public AND city_id = $1 AND category_id IS NOT NULL AND listing_type IS DISTINCT FROM 'WANTED'
               GROUP BY category_id
           )
           SELECT p.id, SUM(own.total)::bigint
           FROM categories p
           JOIN categories c ON c.path = p.path OR c.path LIKE p.path || '/%'
           JOIN own ON own.category_id = c.id
           GROUP BY p.id"#,
    )
    .bind(city)
    .fetch_all(pool)
    .await?;
    Ok(rows.into_iter().collect())
}

async fn load(pool: &PgPool, city: &str) -> Result<(Counts, Counts)> {
    if let Ok(guard) = store().lock() {
        if let Some((at, own, rolled)) = guard.get(city) {
            if at.elapsed() < TTL {
                return Ok((own.clone(), rolled.clone()));
            }
        }
    }
    let (own, rolled) = futures::try_join!(own(pool, city), rolled(pool, city))?;
    let (own, rolled) = (Arc::new(own), Arc::new(rolled));
    if let Ok(mut guard) = store().lock() {
        guard.insert(city.to_string(), (Instant::now(), own.clone(), rolled.clone()));
    }
    Ok((own, rolled))
}

pub async fn category_counts(pool: &PgPool, city: &str) -> Result<HashMap<String, i64>> {
    Ok((*load(pool, city).await?.1).clone())
}

pub async fn category_own_counts(pool: &PgPool, city: &str) -> Result<HashMap<String, i64>> {
    Ok((*load(pool, city).await?.0).clone())
}
