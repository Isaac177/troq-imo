use axum::Router;
use kernel::kernel::Kernel;
use kernel::product::Product;
use utoipa::openapi::OpenApi;

pub fn public(product: &Product) -> Router<Kernel> {
    let router = Router::new()
        .merge(domain::identity::public_routes::<Kernel>())
        .merge(domain::owners::public_routes::<Kernel>())
        .merge(domain::announcements::public_routes::<Kernel>())
        .merge(domain::locations::public_routes::<Kernel>())
        .merge(domain::moderation::public_routes::<Kernel>())
        .merge(domain::catalog::public_routes::<Kernel>())
        .merge(domain::devices::public_routes::<Kernel>())
        .merge(domain::activity::public_routes::<Kernel>())
        .merge(domain::properties::public_routes::<Kernel>())
        .merge(domain::notifications::public_routes::<Kernel>())
        .merge(domain::text_pages::public_routes::<Kernel>())
        .merge(domain::currency_rates::public_routes::<Kernel>());
    if product.nightly() {
        router
            .merge(domain::guests::public_routes::<Kernel>())
            .merge(domain::reviews::public_routes::<Kernel>())
            .merge(domain::billing::public_routes::<Kernel>())
            .merge(domain::admin::public_routes::<Kernel>())
    } else {
        router
    }
}

pub fn guest(product: &Product) -> Router<Kernel> {
    let router = Router::new()
        .merge(domain::identity::guest_routes::<Kernel>())
        .merge(domain::owners::guest_routes::<Kernel>())
        .merge(domain::announcements::guest_routes::<Kernel>())
        .merge(domain::applications::guest_routes::<Kernel>())
        .merge(domain::devices::guest_routes::<Kernel>())
        .merge(domain::chat::guest_routes::<Kernel>())
        .merge(domain::profile_images::guest_routes::<Kernel>())
        .merge(domain::notifications::guest_routes::<Kernel>());
    if product.nightly() {
        router
            .merge(domain::guests::guest_routes::<Kernel>())
            .merge(domain::reviews::guest_routes::<Kernel>())
            .merge(domain::pricing::guest_routes::<Kernel>())
            .merge(domain::reservations::guest_routes::<Kernel>())
            .merge(domain::inventory::guest_routes::<Kernel>())
            .merge(domain::billing::guest_routes::<Kernel>())
            .merge(domain::admin::guest_routes::<Kernel>())
    } else {
        router
    }
}

pub fn owner(product: &Product) -> Router<Kernel> {
    let router = Router::new()
        .merge(domain::identity::owner_routes::<Kernel>())
        .merge(domain::owners::owner_routes::<Kernel>())
        .merge(domain::announcements::owner_routes::<Kernel>())
        .merge(domain::applications::owner_routes::<Kernel>())
        .merge(domain::plans::owner_routes::<Kernel>())
        .merge(domain::properties::owner_routes::<Kernel>())
        .merge(domain::chat::owner_routes::<Kernel>())
        .merge(domain::profile_images::owner_routes::<Kernel>())
        .merge(domain::notifications::owner_routes::<Kernel>())
        .merge(agent::owner_routes::<Kernel>());
    if product.nightly() {
        router
            .merge(domain::guests::owner_routes::<Kernel>())
            .merge(domain::reviews::owner_routes::<Kernel>())
            .merge(domain::pricing::owner_routes::<Kernel>())
            .merge(domain::reservations::owner_routes::<Kernel>())
            .merge(domain::inventory::owner_routes::<Kernel>())
            .merge(domain::billing::owner_routes::<Kernel>())
            .merge(domain::admin::owner_routes::<Kernel>())
    } else {
        router
    }
}

pub fn admin(product: &Product) -> Router<Kernel> {
    let router = Router::new()
        .merge(domain::identity::admin_routes::<Kernel>())
        .merge(domain::owners::admin_routes::<Kernel>())
        .merge(domain::announcements::admin_routes::<Kernel>())
        .merge(domain::applications::admin_routes::<Kernel>())
        .merge(domain::locations::admin_routes::<Kernel>())
        .merge(domain::moderation::admin_routes::<Kernel>())
        .merge(domain::profile_images::admin_routes::<Kernel>())
        .merge(domain::text_pages::admin_routes::<Kernel>())
        .merge(domain::catalog::admin_routes::<Kernel>())
        .merge(domain::catalog_images::admin_routes::<Kernel>())
        .merge(domain::plans::admin_routes::<Kernel>())
        .merge(domain::currency_rates::admin_routes::<Kernel>())
        .merge(domain::properties::admin_routes::<Kernel>())
        .merge(domain::trash::admin_routes::<Kernel>())
        .merge(domain::activity::admin_routes::<Kernel>())
        .merge(domain::stay_detail::admin_routes::<Kernel>())
        .merge(domain::money_detail::admin_routes::<Kernel>())
        .merge(domain::chat_detail::admin_routes::<Kernel>())
        .merge(domain::chat::admin_routes::<Kernel>())
        .merge(domain::notifications::admin_routes::<Kernel>())
        .merge(agent::admin_routes::<Kernel>());
    if product.nightly() {
        router
            .merge(domain::guests::admin_routes::<Kernel>())
            .merge(domain::reviews::admin_routes::<Kernel>())
            .merge(domain::pricing::admin_routes::<Kernel>())
            .merge(domain::reservations::admin_routes::<Kernel>())
            .merge(domain::inventory::admin_routes::<Kernel>())
            .merge(domain::billing::admin_routes::<Kernel>())
            .merge(domain::admin::admin_routes::<Kernel>())
    } else {
        router
    }
}

pub fn documents(product: &Product) -> Vec<OpenApi> {
    let mut documents = vec![
        domain::notifications::openapi(),
        domain::announcements::openapi(),
        domain::announcements::search_core::openapi(),
        domain::applications::openapi(),
        domain::moderation::openapi(),
        domain::text_pages::openapi(),
        domain::locations::openapi(),
        domain::catalog::openapi(),
        domain::catalog_images::openapi(),
        domain::devices::openapi(),
        domain::chat::openapi(),
        domain::profile_images::openapi(),
        domain::plans::openapi(),
        domain::currency_rates::openapi(),
        domain::properties::openapi(),
        domain::trash::openapi(),
        domain::activity::openapi(),
        domain::stay_detail::openapi(),
        domain::money_detail::openapi(),
        domain::chat_detail::openapi(),
        domain::identity::openapi(),
        domain::owners::openapi(),
        agent::openapi(),
    ];
    if product.nightly() {
        documents.extend([
            domain::guests::openapi(),
            domain::reviews::openapi(),
            domain::pricing::openapi(),
            domain::inventory::openapi(),
            domain::reservations::openapi(),
            domain::billing::openapi(),
            domain::admin::openapi(),
        ]);
    }
    documents
}
