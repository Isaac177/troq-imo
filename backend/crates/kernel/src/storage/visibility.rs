const IMMUTABLE: &str = "public, max-age=31536000, immutable";
const REVALIDATE: &str = "public, max-age=3600";
const PRIVATE: &str = "private, no-store";
const MIN_HASH_CHARS: usize = 32;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Visibility {
    Public,
    Private,
}

impl Visibility {
    pub fn cache_control(self) -> &'static str {
        match self {
            Visibility::Public => IMMUTABLE,
            Visibility::Private => PRIVATE,
        }
    }

    pub fn cache_control_for(self, key: &str) -> &'static str {
        match self {
            Visibility::Public if is_content_addressed(key) => IMMUTABLE,
            Visibility::Public => REVALIDATE,
            Visibility::Private => PRIVATE,
        }
    }
}

pub fn is_content_addressed(key: &str) -> bool {
    let name = key.rsplit('/').next().unwrap_or("");
    let stem = name.split(['-', '.']).next().unwrap_or("");
    stem.len() >= MIN_HASH_CHARS && stem.chars().all(|c| c.is_ascii_hexdigit())
}

#[cfg(test)]
mod tests {
    use super::*;

    const HASH: &str = "0123456789abcdef0123456789abcdef";

    #[test]
    fn hashed_public_keys_are_immutable() {
        let key = format!("public/goma/lst-1/{HASH}-card.webp");
        assert_eq!(Visibility::Public.cache_control_for(&key), IMMUTABLE);
        assert!(is_content_addressed(&format!("public/goma/lst-1/{HASH}{HASH}-thumbnail.webp")));
    }

    #[test]
    fn unhashed_public_keys_revalidate() {
        assert_eq!(Visibility::Public.cache_control_for("public/goma/lst-1/seed-omedia-1-card.webp"), REVALIDATE);
        assert_eq!(Visibility::Public.cache_control_for("global/brands/logo.png"), REVALIDATE);
    }

    #[test]
    fn private_keys_are_never_cached() {
        let key = format!("goma/offers/{HASH}.jpg");
        assert_eq!(Visibility::Private.cache_control_for(&key), PRIVATE);
    }
}
