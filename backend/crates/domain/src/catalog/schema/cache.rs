use std::collections::HashMap;
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, Instant};

use super::types::EffectiveSchema;

const TTL: Duration = Duration::from_secs(60);
const MAX_ENTRIES: usize = 512;

struct Entry {
    schema: Arc<EffectiveSchema>,
    stored_at: Instant,
}

fn store() -> &'static Mutex<HashMap<String, Entry>> {
    static STORE: OnceLock<Mutex<HashMap<String, Entry>>> = OnceLock::new();
    STORE.get_or_init(|| Mutex::new(HashMap::new()))
}

pub fn get(category_id: &str, revision: i64) -> Option<Arc<EffectiveSchema>> {
    let guard = store().lock().ok()?;
    let entry = guard.get(category_id)?;
    (entry.schema.revision == revision && entry.stored_at.elapsed() < TTL).then(|| entry.schema.clone())
}

pub fn put(schema: Arc<EffectiveSchema>) {
    let Ok(mut guard) = store().lock() else { return };
    if guard.len() >= MAX_ENTRIES {
        guard.retain(|_, entry| entry.stored_at.elapsed() < TTL);
    }
    if guard.len() >= MAX_ENTRIES {
        guard.clear();
    }
    guard.insert(schema.category.id.clone(), Entry { schema, stored_at: Instant::now() });
}

