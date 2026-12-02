use kernel::storage::validate_key;
use serde::{Deserialize, Serialize};
use serde_json::Value;

pub const THUMBNAIL_EDGE: u32 = 320;
pub const CARD_EDGE: u32 = 640;
pub const DETAIL_EDGE: u32 = 1600;

pub const READY: &str = "READY";
pub const PROCESSING: &str = "PROCESSING";
pub const FAILED: &str = "FAILED";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Size {
    Thumbnail,
    Card,
    Detail,
}

impl Size {
    pub const ALL: [Size; 3] = [Size::Thumbnail, Size::Card, Size::Detail];

    pub fn edge(self) -> u32 {
        match self {
            Size::Thumbnail => THUMBNAIL_EDGE,
            Size::Card => CARD_EDGE,
            Size::Detail => DETAIL_EDGE,
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            Size::Thumbnail => "thumbnail",
            Size::Card => "card",
            Size::Detail => "detail",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Derivative {
    pub key: String,
    pub width: u32,
    pub height: u32,
    pub bytes: u64,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct DerivativeSet {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub thumbnail: Option<Derivative>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub card: Option<Derivative>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub detail: Option<Derivative>,
}

impl DerivativeSet {
    pub fn from_value(value: &Value) -> Self {
        serde_json::from_value(value.clone()).unwrap_or_default()
    }

    pub fn to_value(&self) -> Value {
        serde_json::to_value(self).unwrap_or_else(|_| Value::Object(Default::default()))
    }

    pub fn get(&self, size: Size) -> Option<&Derivative> {
        match size {
            Size::Thumbnail => self.thumbnail.as_ref(),
            Size::Card => self.card.as_ref(),
            Size::Detail => self.detail.as_ref(),
        }
    }

    pub fn set(&mut self, size: Size, derivative: Derivative) {
        match size {
            Size::Thumbnail => self.thumbnail = Some(derivative),
            Size::Card => self.card = Some(derivative),
            Size::Detail => self.detail = Some(derivative),
        }
    }

    pub fn is_complete(&self) -> bool {
        Size::ALL.iter().all(|size| self.get(*size).is_some())
    }

    pub fn keys(&self) -> Vec<String> {
        Size::ALL
            .iter()
            .filter_map(|size| self.get(*size).map(|item| item.key.clone()))
            .collect()
    }
}

pub fn public_key_stem(storage_key: &str, listing_id: &str) -> Option<String> {
    let city = storage_key.split('/').next().filter(|part| !part.is_empty())?;
    let name = storage_key.rsplit('/').next().filter(|part| !part.is_empty())?;
    if city == name {
        return None;
    }
    let stem = match name.rfind('.') {
        Some(index) if index > 0 => &name[..index],
        _ => name,
    };
    let key = format!("public/{city}/{listing_id}/{stem}");
    validate_key(&key).ok()?;
    Some(key)
}

pub fn derivative_key(public_key: &str, size: Size) -> String {
    format!("{public_key}-{}.webp", size.label())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn public_key_follows_the_documented_rule() {
        assert_eq!(
            public_key_stem("goma/offers/abc123.jpg", "lst-1").as_deref(),
            Some("public/goma/lst-1/abc123")
        );
        assert_eq!(
            public_key_stem("kin/offers/seed-omedia-kin-1.jpg", "seed-listing-9").as_deref(),
            Some("public/kin/seed-listing-9/seed-omedia-kin-1")
        );
        assert_eq!(public_key_stem("noslash.jpg", "lst-1"), None);
        assert_eq!(public_key_stem("goma/offers/a.jpg", "../x"), None);
    }

    #[test]
    fn derivative_keys_carry_the_size_label() {
        let stem = "public/goma/lst-1/abc123";
        assert_eq!(derivative_key(stem, Size::Thumbnail), "public/goma/lst-1/abc123-thumbnail.webp");
        assert_eq!(derivative_key(stem, Size::Card), "public/goma/lst-1/abc123-card.webp");
        assert_eq!(derivative_key(stem, Size::Detail), "public/goma/lst-1/abc123-detail.webp");
    }

    #[test]
    fn sizes_are_320_640_1600() {
        let edges: Vec<u32> = Size::ALL.iter().map(|size| size.edge()).collect();
        assert_eq!(edges, [320, 640, 1600]);
    }

    #[test]
    fn set_round_trips_and_detects_partial_sets() {
        let mut set = DerivativeSet::default();
        assert!(!set.is_complete());
        assert_eq!(set.to_value(), json!({}));
        for size in Size::ALL {
            set.set(size, Derivative { key: derivative_key("public/goma/l/a", size), width: 10, height: 5, bytes: 99 });
        }
        assert!(set.is_complete());
        assert_eq!(DerivativeSet::from_value(&set.to_value()), set);
        assert_eq!(set.keys().len(), 3);
        assert!(!DerivativeSet::from_value(&json!({ "card": { "key": "k", "width": 1, "height": 1, "bytes": 1 } })).is_complete());
        assert_eq!(DerivativeSet::from_value(&json!("broken")), DerivativeSet::default());
    }
}
