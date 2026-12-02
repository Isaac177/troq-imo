use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::outbox;
use serde_json::json;

use super::chat_link;
use super::cv;
use super::events;
use super::messages::{
    APPLICATION_ALREADY_SUBMITTED, APPLICATION_CONTACT_UNVERIFIED, APPLICATION_LISTING_NOT_FOUND, APPLICATION_NOT_FOUND,
    APPLICATION_OWN_LISTING, APPLICATION_RATE_LIMITED, APPLICATION_RESUME_INVALID,
};
use super::queries_apply::{self as q, NewApplication};
use super::rules;
use super::types::{ApplicationActionView, ApplyInput, DAILY_LIMIT, SIDE_CANDIDATE, SUBMITTED};
use super::validators;

async fn check_resume(kernel: &Kernel, actor: &Actor, resume_id: &str, city: &str) -> Result<()> {
    let resume = q::resume(kernel.db.pool(), resume_id).await?.ok_or_else(|| Error::bad_request(APPLICATION_RESUME_INVALID))?;
    let valid = resume.listing_type.as_deref() == Some("RESUME") && resume.status == "LIVE" && actor.access.is_member_of(&resume.owner_id);
    let same_city = sqlx::query_scalar::<_, bool>("SELECT city_id = $2 FROM listings WHERE id = $1")
        .bind(resume_id)
        .bind(city)
        .fetch_one(kernel.db.pool())
        .await?;
    if valid && same_city { Ok(()) } else { Err(Error::bad_request(APPLICATION_RESUME_INVALID)) }
}

pub async fn apply(kernel: &Kernel, actor: &Actor, listing_id: &str, input: ApplyInput) -> Result<ApplicationActionView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let me = actor.user_id().as_str().to_string();
    let vacancy = q::vacancy(pool, listing_id).await?.ok_or_else(|| Error::not_found(APPLICATION_LISTING_NOT_FOUND))?;
    let city = City::from_code(&vacancy.city_id)?;
    actor.ensure_city(city)?;
    rules::check_vacancy(&vacancy)?;
    if actor.access.is_member_of(&vacancy.owner_id) {
        return Err(Error::forbidden(APPLICATION_OWN_LISTING));
    }
    let applicant = q::applicant(pool, &me).await?.ok_or_else(|| Error::not_found(APPLICATION_NOT_FOUND))?;
    if !applicant.verified {
        return Err(Error::forbidden(APPLICATION_CONTACT_UNVERIFIED));
    }
    if q::sent_last_day(pool, &me).await? >= DAILY_LIMIT {
        return Err(Error::too_many_requests(APPLICATION_RATE_LIMITED).with_params(json!({ "max": DAILY_LIMIT })));
    }
    let cover = validators::cover(input.cover_message.as_deref())?;
    let resume_id = input.resume_listing_id.as_deref().map(str::trim).filter(|value| !value.is_empty());
    if let Some(resume_id) = resume_id {
        check_resume(kernel, actor, resume_id, &vacancy.city_id).await?;
    }
    let file = input.cv.as_ref().map(validators::cv).transpose()?;
    let key = match &file {
        Some(file) => Some(cv::store(kernel, city, file).await?),
        None => None,
    };
    let id = new_id("japp");
    let mut tx = pool.begin().await?;
    let inserted = q::insert(
        &mut tx,
        &NewApplication {
            id: &id,
            city: &vacancy.city_id,
            listing_id: &vacancy.id,
            owner_id: &vacancy.owner_id,
            applicant: &me,
            resume_listing_id: resume_id,
            cover: &cover,
            cv_key: key.as_deref(),
            cv_name: file.as_ref().map(|file| file.file_name.as_str()),
            cv_mime: file.as_ref().map(|file| file.mime),
        },
    )
    .await?;
    if !inserted {
        drop(tx);
        if let Some(key) = &key {
            cv::remove(kernel, key).await;
        }
        return Err(Error::conflict(APPLICATION_ALREADY_SUBMITTED));
    }
    q::add_event(&mut tx, &new_id("jappev"), &id, Some(me.as_str()), SIDE_CANDIDATE, None, SUBMITTED, None).await?;
    let owner_user = q::owner_primary_user(pool, &vacancy.owner_id).await?;
    let data = events::submitted(&id, &vacancy.id, &vacancy.owner_id, owner_user.as_deref(), &applicant.name, &vacancy.title_en, &vacancy.title_fr);
    outbox::enqueue(&mut tx, city, "application", &id, events::SUBMITTED, data).await?;
    tx.commit().await?;
    let first = (!cover.is_empty()).then_some(cover.as_str());
    let conversation = match chat_link::open_candidate_thread(kernel, actor, &vacancy.id, first).await {
        Ok(conversation) => {
            q::set_chat(pool, &id, &conversation).await?;
            Some(conversation)
        }
        Err(error) => {
            tracing::warn!(error = %error, application = %id, "application chat could not be opened");
            None
        }
    };
    Ok(ApplicationActionView { id, status: SUBMITTED.to_string(), chat_conversation_id: conversation })
}

pub async fn withdraw(kernel: &Kernel, actor: &Actor, id: &str) -> Result<ApplicationActionView> {
    actor.ensure_writable()?;
    let mut tx = kernel.db.pool().begin().await?;
    let found = q::lock(&mut tx, id).await?.filter(|row| row.applicant_user_id == actor.user_id().as_str());
    let found = found.ok_or_else(|| Error::not_found(APPLICATION_NOT_FOUND))?;
    actor.ensure_city(City::from_code(&found.city_id)?)?;
    let target = validators::withdraw_transition(&found.status)?;
    q::set_status(&mut tx, id, target, None).await?;
    q::add_event(&mut tx, &new_id("jappev"), id, Some(actor.user_id().as_str()), SIDE_CANDIDATE, Some(found.status.as_str()), target, None).await?;
    tx.commit().await?;
    Ok(ApplicationActionView { id: id.to_string(), status: target.to_string(), chat_conversation_id: found.chat_conversation_id })
}
