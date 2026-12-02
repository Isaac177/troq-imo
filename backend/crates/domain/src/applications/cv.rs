use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::city::City;
use kernel::storage::{key_for, unique_name, Scope, Visibility};
use tokio::time::Duration;

use super::messages::APPLICATION_CV_MISSING;
use super::types::{CvLink, CV_LINK_SECONDS};
use super::validators::CvFile;

pub async fn store(kernel: &Kernel, city: City, file: &CvFile) -> Result<String> {
    let key = key_for(&Scope::for_city(city), "applications/cv", &unique_name(file.extension))
        .map_err(|error| Error::internal(error.to_string()))?;
    kernel
        .storage
        .put(Visibility::Private, &key, file.bytes.clone(), file.mime)
        .await
        .map_err(|error| Error::internal(error.to_string()))?;
    Ok(key)
}

pub async fn remove(kernel: &Kernel, key: &str) {
    if let Err(error) = kernel.storage.delete(Visibility::Private, key).await {
        tracing::warn!(error = %error, "application cv could not be deleted");
    }
}

pub async fn link(kernel: &Kernel, key: Option<&str>, file_name: Option<&str>) -> Result<CvLink> {
    let (Some(key), Some(file_name)) = (key, file_name) else {
        return Err(Error::not_found(APPLICATION_CV_MISSING));
    };
    let url = kernel
        .storage
        .presign_get(Visibility::Private, key, Some(Duration::from_secs(CV_LINK_SECONDS)))
        .await
        .map_err(|error| Error::internal(error.to_string()))?;
    Ok(CvLink { url, file_name: file_name.to_string(), expires_in_seconds: CV_LINK_SECONDS })
}
