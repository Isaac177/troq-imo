use axum::routing::{delete, get, patch, post, put};
use axum::Router;
use kernel::KernelState;
use utoipa::OpenApi;

use super::api_types::{
    CatalogView, CityView, OwnerReferenceView, ChallengeResponse, IssueOtpInput, LoginRequest, MessageResponse,
    OtpChannelResponse, PermissionView, PresetView, ProofResponse, RefreshRequest, RegisterRequest,
    ResetPasswordRequest, TokenResponse, VerifyOtpInput,
};
use super::handlers_owner as owner;
use super::handlers_invitations as invitations;
use super::handlers_public as public;
use super::handlers_password as password;
use super::handlers_session as session;
use super::handlers_account as account_handlers;
use super::account_delete::{DeleteAccountInput, DeletionView};
use super::account_view::AccountView;
use super::handlers_contact as contact;
use super::handlers_admin_identity as admin;
use super::admin_users::{handler as admin_users, types as admin_user_types};
use super::admin_users::detail::handlers as user_detail;
use super::contact_change::{ContactChangeInput, ContactOtpInput, PasswordChangeInput};
use super::agreements::{AgreementInput, AgreementView, OwnerAgreementView};
use super::transfers::{CreateTransfer, TransferView};
use super::invitations::{CreateInvitation, InvitationView, MyInvitationView};
use super::manage_overrides::{OwnerOverride, SetOwnerOverride};
use super::overrides::OverrideEffect;
use super::session_view::{PermissionGrantView, SessionOwner, SessionUser, SessionView};
use super::team::{MemberOverride, MemberView, SetMemberPermissions};
use super::property_grants::{PropertyGrantView, SetPropertyGrants};
use crate::owners::{OwnerContact, OwnerMembership, UpdateOwnerContact};

pub fn public_routes<S>() -> Router<S>
where S: KernelState + Clone + Send + Sync + 'static {
    Router::new()
        .route("/auth/challenge", get(public::challenge::<S>))
        .route("/auth/register/otp", post(public::issue_otp::<S>))
        .route("/auth/register/verify", post(public::verify_otp::<S>))
        .route("/auth/password/forgot", post(password::forgot::<S>))
        .route("/auth/password/verify", post(password::verify::<S>))
        .route("/auth/password/reset", post(password::reset::<S>))
        .route("/auth/register", post(public::register::<S>))
        .route("/auth/login", post(public::login::<S>))
        .route("/auth/refresh", post(public::refresh::<S>))
        .route("/languages", get(public::languages::<S>))
        .route("/city-context", get(public::city_context::<S>))
        .route("/permission-catalog", get(public::permission_catalog::<S>))
        .route("/owner-reference", get(public::owner_reference::<S>))
}

pub fn guest_routes<S>() -> Router<S>
where S: KernelState + Clone + Send + Sync + 'static {
    Router::new()
        .route("/session", get(session::session::<S>))
        .route("/session/logout", post(session::logout::<S>))
        .route("/account", get(account_handlers::get::<S>))
        .route("/account/delete", post(account_handlers::delete::<S>))
        .route("/profile", patch(session::update_me::<S>))
        .route("/profile/contact/otp", post(contact::contact_otp::<S>))
        .route("/profile/contact", patch(contact::update_contact::<S>))
        .route("/profile/password", post(contact::change_password::<S>))
        .route("/invitations", get(invitations::mine::<S>))
        .route("/invitations/:invitation_id/accept", post(invitations::accept::<S>))
}

pub fn owner_routes<S>() -> Router<S>
where S: KernelState + Clone + Send + Sync + 'static {
    Router::new()
        .route("/owners", get(owner::my_owners::<S>))
        .route("/owners/:owner_id/contact", get(owner::get_contact::<S>).patch(owner::update_contact::<S>))
        .route("/owners/:owner_id/members", get(owner::list_owner_members::<S>))
        .route("/owners/:owner_id/members/:user_id", delete(owner::remove::<S>))
        .route("/owners/:owner_id/members/:user_id/permissions", put(owner::set_permissions::<S>))
        .route("/owners/:owner_id/property-grants", get(owner::list_property_access::<S>))
        .route("/owners/:owner_id/members/:user_id/property-grants", put(owner::set_property_access::<S>))
        .route("/owners/:owner_id/agreement", get(owner::get_agreement::<S>))
        .route("/owners/:owner_id/agreement/:version_id/accept", post(owner::accept_agreement::<S>))
        .route("/owners/:owner_id/transfers", get(owner::list_transfers::<S>).post(owner::create_transfer::<S>))
        .route("/owners/:owner_id/transfers/:transfer_id/accept", post(owner::accept_transfer::<S>))
        .route("/owners/:owner_id/transfers/:transfer_id/cancel", post(owner::cancel_transfer::<S>))
        .route("/owners/:owner_id/members/:user_id/overrides", put(owner::set_override::<S>))
        .route("/owners/:owner_id/members/:user_id/overrides/:override_id", delete(owner::clear_override::<S>))
        .route("/owners/:owner_id/invitations", get(invitations::list::<S>).post(invitations::create::<S>))
        .route("/owners/:owner_id/invitations/:invitation_id", delete(invitations::revoke::<S>))
}

pub fn admin_routes<S>() -> Router<S>
where S: KernelState + Clone + Send + Sync + 'static {
    Router::new()
        .route("/agreements", get(admin::list::<S>).post(admin::create::<S>))
        .route("/agreements/:agreement_id/publish", post(admin::publish::<S>))
        .route("/agreements/:agreement_id/retire", post(admin::retire::<S>))
        .route("/users", get(admin_users::list::<S>))
        .route("/users/:user_id", get(admin_users::get::<S>))
        .route("/users/:user_id/overview", get(user_detail::get::<S>))
        .route("/users/:user_id/sections/:key", get(user_detail::section::<S>))
        .route("/users/:user_id/platform-permissions", put(admin_users::set_platform_permissions::<S>))
}

#[derive(OpenApi)]
#[openapi(
    paths(
        public::challenge, public::issue_otp, public::verify_otp, public::register, public::login,
        password::forgot, password::verify, password::reset,
        public::refresh, public::languages, public::city_context, public::permission_catalog, public::owner_reference,
        session::session, session::logout, session::update_me,
        account_handlers::get, account_handlers::delete,
        contact::contact_otp, contact::update_contact, contact::change_password,
        invitations::mine, invitations::accept, invitations::create, invitations::list, invitations::revoke,
        owner::my_owners, owner::get_contact, owner::update_contact, owner::list_owner_members, owner::set_permissions,
        owner::remove, owner::set_override, owner::clear_override, owner::list_property_access, owner::set_property_access,
        owner::get_agreement, owner::accept_agreement, owner::list_transfers, owner::create_transfer, owner::accept_transfer, owner::cancel_transfer,
        admin::list, admin::create, admin::publish, admin::retire,
        admin_users::list, admin_users::get, admin_users::set_platform_permissions,
        user_detail::get, user_detail::section
    ),
    components(schemas(
        TokenResponse, ProofResponse, OtpChannelResponse, ResetPasswordRequest, ChallengeResponse, IssueOtpInput, VerifyOtpInput, RegisterRequest,
        LoginRequest, RefreshRequest, CityView, PermissionView, PresetView, CatalogView, OwnerReferenceView,
        AccountView, DeleteAccountInput, DeletionView, MessageResponse, SessionView, SessionUser, PermissionGrantView, SessionOwner, OwnerMembership,
        OwnerContact, UpdateOwnerContact, MemberView, MemberOverride, SetMemberPermissions, OwnerOverride,
        SetOwnerOverride, OverrideEffect, CreateInvitation, InvitationView, MyInvitationView,
        session::ProfileInput, ContactOtpInput, ContactChangeInput, PasswordChangeInput,
        PropertyGrantView, SetPropertyGrants, AgreementView, OwnerAgreementView, AgreementInput, TransferView, CreateTransfer,
        admin_user_types::AdminUserSummary, admin_user_types::AdminUserCounts, admin_user_types::AdminUserList, admin_user_types::AdminUserOwner,
        admin_user_types::AdminUserOverride, admin_user_types::AdminUserDetail, admin_user_types::SetPlatformPermissions,
        crate::detail::DetailOverview, crate::detail::SectionPage
    ))
)]
struct Doc;

pub fn openapi() -> utoipa::openapi::OpenApi {
    Doc::openapi()
}
