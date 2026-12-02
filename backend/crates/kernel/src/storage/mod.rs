mod client;
mod config;
mod data_url;
mod error;
mod keys;
mod presign;
mod stored;
mod visibility;

pub use client::{ObjectMeta, Storage};
pub use config::StorageConfig;
pub use data_url::{extension_for_mime, is_data_url, parse_data_url, DataUrl};
pub use error::{StorageError, StorageResult};
pub use keys::{
    is_public_key, key_for, key_in_scopes, public_key_for, sanitize_segment, unique_name, validate_key, Scope,
    PUBLIC_PREFIX,
};
pub use stored::{classify, public_url, resolve_public, StoredRef};
pub use visibility::{is_content_addressed, Visibility};
