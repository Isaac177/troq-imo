use base64::Engine;
use domain::properties::media::{access, check_image, delete_image, image_url, service as media_service, types::AddMediaInput, upload_image, ImageFolder};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::files::clean_file_name;
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::OFFERS_READ;
use kernel::storage::{key_in_scopes, Scope, Visibility};
use serde_json::{json, Value};

use super::progress::{progress, read_text};
use super::queries;
use super::types::*;
use crate::messages::*;

fn invalid() -> Error {
    Error::bad_request(AGENT_DRAFT_INVALID)
}

fn authorize(actor: &Actor, owner_id: &str) -> Result<()> {
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(AGENT_DRAFT_NOT_FOUND));
    }
    actor.require_scoped(OFFERS_READ, Some(owner_id), None)
}

fn check_form(form: &Value) -> Result<()> {
    if form.is_object() && form.to_string().len() <= FORM_LIMIT_BYTES {
        Ok(())
    } else {
        Err(invalid())
    }
}

async fn owned(kernel: &Kernel, actor: &Actor, draft_id: &str) -> Result<DraftRow> {
    let draft = queries::find(kernel.db.pool(), actor.city.code(), actor.user_id().as_str(), draft_id).await?.ok_or_else(|| Error::not_found(AGENT_DRAFT_NOT_FOUND))?;
    authorize(actor, &draft.owner_id)?;
    Ok(draft)
}

async fn photo_views(kernel: &Kernel, rows: Vec<DraftPhotoRow>) -> Vec<DraftPhotoView> {
    let mut views = Vec::new();
    for row in rows {
        let url = image_url(&kernel.storage, &row.storage_key).await.ok();
        views.push(DraftPhotoView { id: row.id, file_name: row.file_name, size_bytes: row.size_bytes, url });
    }
    views
}

pub async fn list(kernel: &Kernel, actor: &Actor, page: PageRequest) -> Result<Page<DraftSummaryView>> {
    let (rows, total) = queries::list(kernel.db.pool(), actor.city.code(), actor.user_id().as_str(), page).await?;
    let mut items = Vec::new();
    for row in rows {
        let cover_url = match &row.cover_key {
            Some(key) => image_url(&kernel.storage, key).await.ok(),
            None => None,
        };
        items.push(DraftSummaryView {
            progress: progress(&row.form, row.photo_count),
            name_en: read_text(&row.form, "nameEn"),
            name_fr: read_text(&row.form, "nameFr"),
            property_type: Some(read_text(&row.form, "propertyType")).filter(|value| !value.is_empty()),
            neighborhood: read_text(&row.form, "neighborhood"),
            id: row.id,
            owner_id: row.owner_id,
            owner_name: row.owner_name,
            photo_count: row.photo_count,
            cover_url,
            updated_at: row.updated_at,
        });
    }
    Ok(Page::new(items, total, page))
}

pub async fn get(kernel: &Kernel, actor: &Actor, draft_id: &str) -> Result<PropertyDraftView> {
    let draft = owned(kernel, actor, draft_id).await?;
    let photos = photo_views(kernel, queries::photos(kernel.db.pool(), &draft.id).await?).await;
    Ok(PropertyDraftView { id: draft.id, owner_id: draft.owner_id, form: draft.form, photos, updated_at: draft.updated_at })
}

pub async fn create(kernel: &Kernel, actor: &Actor, input: CreateDraftInput) -> Result<PropertyDraftView> {
    actor.ensure_writable()?;
    authorize(actor, &input.owner_id)?;
    check_form(&input.form)?;
    let id = new_id("prop-draft");
    queries::insert(kernel.db.pool(), &id, actor.city.code(), &input.owner_id, actor.user_id().as_str(), &input.form).await?;
    get(kernel, actor, &id).await
}

pub async fn save(kernel: &Kernel, actor: &Actor, draft_id: &str, input: SaveDraftInput) -> Result<PropertyDraftView> {
    actor.ensure_writable()?;
    check_form(&input.form)?;
    owned(kernel, actor, draft_id).await?;
    queries::update_form(kernel.db.pool(), draft_id, &input.form).await?;
    get(kernel, actor, draft_id).await
}

pub async fn add_photo(kernel: &Kernel, actor: &Actor, draft_id: &str, input: AddDraftPhotoInput) -> Result<DraftPhotoView> {
    actor.ensure_writable()?;
    owned(kernel, actor, draft_id).await?;
    let pool = kernel.db.pool();
    if queries::photo_count(pool, draft_id).await? >= PHOTO_LIMIT {
        return Err(Error::bad_request(AGENT_ATTACHMENT_LIMIT).with_params(json!({ "max": PHOTO_LIMIT })));
    }
    let invalid_photo = || Error::bad_request(AGENT_ATTACHMENT_INVALID);
    let file_name = clean_file_name(&input.file_name).map_err(|_| invalid_photo())?;
    let content = base64::engine::general_purpose::STANDARD.decode(input.content_base64.trim()).map_err(|_| invalid_photo())?;
    let image_type = check_image(&input.mime_type, &content).map_err(|reason| invalid_photo().with_params(json!({ "reason": format!("{reason:?}") })))?;
    let id = new_id("prop-draft-photo");
    let storage_key = upload_image(&kernel.storage, actor.city, ImageFolder::Agent, &id, image_type, &content).await.map_err(|error| Error::internal(error.to_string()))?;
    if let Err(error) = queries::insert_photo(pool, draft_id, &id, &file_name, image_type.mime(), content.len() as i32, &storage_key).await {
        let _ = delete_image(&kernel.storage, &storage_key).await;
        return Err(error);
    }
    queries::touch(pool, draft_id).await?;
    let url = image_url(&kernel.storage, &storage_key).await.ok();
    Ok(DraftPhotoView { id, file_name, size_bytes: content.len() as i32, url })
}

pub async fn remove_photo(kernel: &Kernel, actor: &Actor, photo_id: &str) -> Result<()> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let photo = queries::find_photo(pool, actor.city.code(), actor.user_id().as_str(), photo_id).await?.ok_or_else(|| Error::not_found(AGENT_DRAFT_NOT_FOUND))?;
    let _ = delete_image(&kernel.storage, &photo.storage_key).await;
    queries::delete_photo(pool, photo_id).await
}

pub async fn discard(kernel: &Kernel, actor: &Actor, draft_id: &str) -> Result<()> {
    actor.ensure_writable()?;
    let draft = owned(kernel, actor, draft_id).await?;
    let pool = kernel.db.pool();
    for photo in queries::photos(pool, &draft.id).await? {
        let _ = delete_image(&kernel.storage, &photo.storage_key).await;
    }
    queries::delete_draft(pool, &draft.id).await
}

pub async fn attach(kernel: &Kernel, actor: &Actor, draft_id: &str, input: AttachDraftInput) -> Result<DraftAttachedView> {
    actor.ensure_writable()?;
    let draft = owned(kernel, actor, draft_id).await?;
    let pool = kernel.db.pool();
    let scope = access::scoped(pool, actor, &input.property_id, true, false).await?;
    let mut attached = 0;
    for photo in queries::photos(pool, &draft.id).await? {
        if !key_in_scopes(&photo.storage_key, &[Scope::for_city(actor.city)]) {
            continue;
        }
        let bytes = kernel.storage.get_bytes(Visibility::Private, &photo.storage_key).await.map_err(|_| Error::bad_request(AGENT_ATTACHMENT_INVALID))?;
        let content_base64 = base64::engine::general_purpose::STANDARD.encode(&bytes);
        let media = AddMediaInput { client_key: format!("draft-{}", photo.id), file_name: photo.file_name.clone(), mime_type: photo.mime_type.clone(), content_base64, alt_en: String::new(), alt_fr: String::new() };
        media_service::add(pool, &kernel.storage, actor, scope.target(), media).await?;
        let _ = delete_image(&kernel.storage, &photo.storage_key).await;
        queries::delete_photo(pool, &photo.id).await?;
        attached += 1;
    }
    queries::delete_draft(pool, &draft.id).await?;
    Ok(DraftAttachedView { attached })
}

pub async fn context(kernel: &Kernel, actor: &Actor, owner_id: &str, draft_id: &str) -> Result<(Value, Vec<(String, Vec<u8>)>)> {
    let draft = owned(kernel, actor, draft_id).await?;
    if draft.owner_id != owner_id {
        return Err(invalid());
    }
    let mut images = Vec::new();
    for photo in queries::photos(kernel.db.pool(), &draft.id).await? {
        if let Ok(bytes) = kernel.storage.get_bytes(Visibility::Private, &photo.storage_key).await {
            images.push((photo.mime_type, bytes.to_vec()));
        }
    }
    Ok((draft.form, images))
}
