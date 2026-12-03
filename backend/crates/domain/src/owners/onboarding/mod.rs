mod admin;
mod applications;
mod documents;
mod instant;
mod owner_admin;
pub mod handlers;
pub mod types;

pub use instant::become_owner;
pub use admin::{application_detail, decide, list_applications, review_document, DocumentReview};
pub use owner_admin::{change_owner_status, list_owners};
pub use applications::{create_or_update_draft, list_mine, submit, withdraw};
pub use documents::{add as add_document, remove as remove_document};
pub use types::{
    AddDocumentInput, ApplicationFilter, BecomeOwnerInput, BecomeOwnerView, ApplicationInput, ApplicationView, OwnerDecisionInput, OwnerStatusInput,
};
