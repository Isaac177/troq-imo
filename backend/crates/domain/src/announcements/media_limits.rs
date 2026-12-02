use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::PgPool;

use super::media_messages::MEDIA_LIMIT_REACHED;
use crate::catalog::load_unchecked;

pub const DEFAULT_PHOTO_LIMIT: i64 = 12;

pub async fn photo_limit(pool: &PgPool, category_id: Option<&str>) -> Result<i64> {
    let Some(category_id) = category_id.filter(|id| !id.is_empty()) else {
        return Ok(DEFAULT_PHOTO_LIMIT);
    };
    let schema = load_unchecked(pool, category_id).await?;
    Ok(i64::from(schema.rules.photos_max).max(0))
}

pub fn ensure_room(count: i64, adding: i64, max: i64) -> Result<()> {
    if count + adding > max {
        Err(Error::conflict(MEDIA_LIMIT_REACHED).with_params(json!({ "max": max, "count": count })))
    } else {
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn room_is_checked_against_the_category_maximum() {
        assert!(ensure_room(4, 1, 5).is_ok());
        assert!(ensure_room(5, 1, 5).is_err());
        assert!(ensure_room(3, 3, 5).is_err());
        assert!(ensure_room(0, 1, 0).is_err());
        assert!(ensure_room(0, 0, 0).is_ok());
    }

    #[test]
    fn the_error_carries_the_limit() {
        let error = ensure_room(5, 1, 5).unwrap_err();
        assert_eq!(error.code().as_str(), "MEDIA_LIMIT_REACHED");
    }
}
