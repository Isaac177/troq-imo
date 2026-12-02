use std::collections::HashMap;
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, Instant};

use super::types::{FacetResponse, SearchQuery};

const TTL: Duration = Duration::from_secs(30);
const MAX_ENTRIES: usize = 256;

struct Entry {
    stored_at: Instant,
    value: Arc<FacetResponse>,
}

fn store() -> &'static Mutex<HashMap<String, Entry>> {
    static STORE: OnceLock<Mutex<HashMap<String, Entry>>> = OnceLock::new();
    STORE.get_or_init(|| Mutex::new(HashMap::new()))
}

pub fn key(query: &SearchQuery) -> String {
    format!("{}|{}|{:016x}", query.city, query.category_id(), query.signature())
}

pub fn get(key: &str) -> Option<Arc<FacetResponse>> {
    let guard = store().lock().ok()?;
    let entry = guard.get(key)?;
    (entry.stored_at.elapsed() < TTL).then(|| entry.value.clone())
}

pub fn put(key: String, value: Arc<FacetResponse>) {
    let Ok(mut guard) = store().lock() else { return };
    if guard.len() >= MAX_ENTRIES {
        guard.retain(|_, entry| entry.stored_at.elapsed() < TTL);
    }
    if guard.len() >= MAX_ENTRIES {
        guard.clear();
    }
    guard.insert(key, Entry { stored_at: Instant::now(), value });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn stored_values_are_returned_until_expiry_and_the_store_is_capped() {
        put("a|b|1".to_string(), Arc::new(FacetResponse { filters: Vec::new() }));
        assert!(get("a|b|1").is_some());
        assert!(get("a|b|2").is_none());
        for index in 0..(MAX_ENTRIES + 10) {
            put(format!("k|{index}"), Arc::new(FacetResponse { filters: Vec::new() }));
        }
        assert!(store().lock().unwrap().len() <= MAX_ENTRIES);
    }
}
