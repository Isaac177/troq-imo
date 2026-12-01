use base64::Engine;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;

use super::access::Viewer;
use super::messages::{CHAT_IMAGE_INVALID, CHAT_IMAGE_TOO_LARGE, CHAT_IMAGE_UNSUPPORTED};
use super::types::ChatImageInput;
use crate::properties::media::{check_image, upload_image, ImageFolder, ImageRejection};

fn rejection(reason: ImageRejection) -> Error {
    match reason {
        ImageRejection::TooLarge => Error::bad_request(CHAT_IMAGE_TOO_LARGE),
        ImageRejection::UnsupportedType => Error::bad_request(CHAT_IMAGE_UNSUPPORTED),
        _ => Error::bad_request(CHAT_IMAGE_INVALID),
    }
}

pub async fn store(kernel: &Kernel, viewer: &Viewer, input: &ChatImageInput) -> Result<String> {
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(input.content.trim())
        .map_err(|_| Error::bad_request(CHAT_IMAGE_INVALID))?;
    let image_type = check_image(input.mime_type.trim(), &bytes).map_err(rejection)?;
    upload_image(&kernel.storage, viewer.city, ImageFolder::Chat, &new_id("cimg"), image_type, &bytes)
        .await
        .map_err(|error| Error::internal(error.to_string()))
}
