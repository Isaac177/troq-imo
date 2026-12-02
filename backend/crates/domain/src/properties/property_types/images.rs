use kernel::kernel::Kernel;

use super::types::{PropertyTypePublicView, PropertyTypeView};
use crate::catalog_images::{urls, Target};

pub async fn attach_admin(kernel: &Kernel, items: &mut [PropertyTypeView]) {
    let ids: Vec<String> = items.iter().map(|item| item.code.clone()).collect();
    let found = urls(kernel, Target::PropertyType, &ids).await;
    for item in items {
        item.image_url = found.get(&item.code).cloned();
    }
}

pub async fn attach_public(kernel: &Kernel, items: &mut [PropertyTypePublicView]) {
    let ids: Vec<String> = items.iter().map(|item| item.code.clone()).collect();
    let found = urls(kernel, Target::PropertyType, &ids).await;
    for item in items {
        item.image_url = found.get(&item.code).cloned();
    }
}
