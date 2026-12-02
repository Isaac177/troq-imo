use kernel::kernel::Kernel;

use super::types::{AdminCategoryDetail, AdminCategoryItem, CategoryNode};
use crate::catalog_images::{urls, Target};

pub async fn attach_items(kernel: &Kernel, items: &mut [AdminCategoryItem]) {
    let ids: Vec<String> = items.iter().map(|item| item.id.clone()).collect();
    let found = urls(kernel, Target::Category, &ids).await;
    for item in items {
        item.image_url = found.get(&item.id).cloned();
    }
}

pub async fn attach_detail(kernel: &Kernel, detail: &mut AdminCategoryDetail) {
    let ids = vec![detail.item.id.clone()];
    detail.item.image_url = urls(kernel, Target::Category, &ids).await.remove(&detail.item.id);
}

fn collect(nodes: &[CategoryNode], ids: &mut Vec<String>) {
    for node in nodes {
        ids.push(node.id.clone());
        collect(&node.children, ids);
    }
}

fn fill(nodes: &mut [CategoryNode], found: &std::collections::HashMap<String, String>) {
    for node in nodes {
        node.image_url = found.get(&node.id).cloned();
        fill(&mut node.children, found);
    }
}

pub async fn attach_nodes(kernel: &Kernel, nodes: &mut [CategoryNode]) {
    let mut ids = Vec::new();
    collect(nodes, &mut ids);
    let found = urls(kernel, Target::Category, &ids).await;
    fill(nodes, &found);
}
