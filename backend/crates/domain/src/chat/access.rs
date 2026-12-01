use kernel::auth::Actor;
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::permissions::names::{CHAT_SUPPORT, MESSAGES_WRITE};

use super::messages::CHAT_NOT_FOUND;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Side {
    User,
    Owner,
    Staff,
}

impl Side {
    pub const fn code(self) -> &'static str {
        match self {
            Side::User => "USER",
            Side::Owner => "OWNER",
            Side::Staff => "STAFF",
        }
    }
}

#[derive(Debug, Clone)]
pub struct Viewer {
    pub side: Side,
    pub me: String,
    pub city: City,
    pub owner_id: Option<String>,
}

impl Viewer {
    pub fn scope_sql(&self) -> &'static str {
        match self.side {
            Side::User => "c.user_id = $4",
            Side::Owner => "c.owner_id = $4",
            Side::Staff => "c.kind IN ('SUPPORT', 'DIRECT') AND $4::text IS NULL",
        }
    }

    pub fn scope_value(&self) -> Option<String> {
        match self.side {
            Side::User => Some(self.me.clone()),
            Side::Owner => self.owner_id.clone(),
            Side::Staff => None,
        }
    }
}

pub fn guest(actor: &Actor) -> Viewer {
    Viewer { side: Side::User, me: actor.user_id().as_str().to_string(), city: actor.city, owner_id: None }
}

pub fn owner(actor: &Actor, owner_id: Option<&str>) -> Result<Viewer> {
    let owner_id = owner_id.map(str::trim).filter(|value| !value.is_empty()).ok_or_else(|| Error::not_found(CHAT_NOT_FOUND))?;
    if !actor.access.is_member_of(owner_id) {
        return Err(Error::not_found(CHAT_NOT_FOUND));
    }
    actor.require_scoped(MESSAGES_WRITE, Some(owner_id), None)?;
    Ok(Viewer { side: Side::Owner, me: actor.user_id().as_str().to_string(), city: actor.city, owner_id: Some(owner_id.to_string()) })
}

pub fn staff(actor: &Actor) -> Result<Viewer> {
    actor.require_platform(CHAT_SUPPORT)?;
    Ok(Viewer { side: Side::Staff, me: actor.user_id().as_str().to_string(), city: actor.city, owner_id: None })
}
