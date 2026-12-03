use std::collections::HashMap;

use kernel::{Error, Result};
use sqlx::{PgConnection, PgPool};

use super::catalog::{self, EventDef};
use super::codes::PREFERENCE_KEY_INVALID;
use super::types::PreferenceView;

pub const MASTER_KEY: &str = "*";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Medium {
    InApp,
    Push,
    Email,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Channels {
    pub in_app: bool,
    pub push: bool,
    pub email: bool,
}

impl Channels {
    pub const ALL_ON: Channels = Channels { in_app: true, push: true, email: true };

    pub fn allows(self, medium: Medium) -> bool {
        match medium {
            Medium::InApp => self.in_app,
            Medium::Push => self.push,
            Medium::Email => self.email,
        }
    }

    fn both(self, other: Channels) -> Channels {
        Channels { in_app: self.in_app && other.in_app, push: self.push && other.push, email: self.email && other.email }
    }
}

pub fn defaults(def: &EventDef) -> Channels {
    Channels { in_app: true, push: true, email: def.default_email }
}

type Row = (String, String, Channels);

fn own_choice(rows: &[&Row], def: &EventDef) -> Channels {
    let category = format!("category:{}", def.category);
    rows.iter()
        .find(|(_, key, _)| key == def.key)
        .or_else(|| rows.iter().find(|(_, key, _)| *key == category))
        .map(|(_, _, channels)| *channels)
        .unwrap_or_else(|| defaults(def))
}

pub fn resolve(rows: &[Row], user_ids: &[String], def: &EventDef) -> HashMap<String, Channels> {
    user_ids
        .iter()
        .map(|user_id| {
            let mine: Vec<&Row> = rows.iter().filter(|(owner, _, _)| owner == user_id).collect();
            let master = mine
                .iter()
                .find(|(_, key, _)| key == MASTER_KEY)
                .map(|(_, _, channels)| *channels)
                .unwrap_or(Channels::ALL_ON);
            (user_id.clone(), own_choice(&mine, def).both(master))
        })
        .collect()
}

async fn fetch_rows(conn: &mut PgConnection, user_ids: &[String], def: &EventDef) -> Result<Vec<Row>> {
    let keys = vec![def.key.to_string(), format!("category:{}", def.category), MASTER_KEY.to_string()];
    let rows = sqlx::query_as::<_, (String, String, bool, bool, bool)>(
        "SELECT user_id, event_key, in_app, push, email FROM notification_event_preferences WHERE user_id = ANY($1) AND event_key = ANY($2)",
    )
    .bind(user_ids)
    .bind(&keys)
    .fetch_all(conn)
    .await?;
    Ok(rows
        .into_iter()
        .map(|(user, key, in_app, push, email)| (user, key, Channels { in_app, push, email }))
        .collect())
}

pub async fn effective(conn: &mut PgConnection, user_ids: &[String], def: &EventDef) -> Result<HashMap<String, Channels>> {
    let rows = fetch_rows(conn, user_ids, def).await?;
    Ok(resolve(&rows, user_ids, def))
}

pub async fn allows(pool: &PgPool, user_id: &str, event_key: &str, medium: Medium) -> Result<bool> {
    let Some(def) = catalog::find(event_key) else {
        return Ok(false);
    };
    let mut conn = pool.acquire().await?;
    let users = [user_id.to_string()];
    let chosen = effective(&mut conn, &users, def).await?;
    Ok(chosen.get(user_id).copied().unwrap_or_else(|| defaults(def)).allows(medium))
}

pub async fn list(pool: &PgPool, user_id: &str, audience: &str) -> Result<Vec<PreferenceView>> {
    let rows = sqlx::query_as::<_, (String, bool, bool, bool)>(
        "SELECT event_key, in_app, push, email FROM notification_event_preferences WHERE user_id = $1",
    )
    .bind(user_id)
    .fetch_all(pool)
    .await?;
    let saved: HashMap<String, Channels> = rows
        .into_iter()
        .map(|(key, in_app, push, email)| (key, Channels { in_app, push, email }))
        .collect();
    let view = |key: &str, channels: Channels| PreferenceView { event_key: key.to_string(), in_app: channels.in_app, push: channels.push, email: channels.email };
    let mut items = vec![view(MASTER_KEY, saved.get(MASTER_KEY).copied().unwrap_or(Channels::ALL_ON))];
    for def in catalog::for_audience(audience) {
        let category = format!("category:{}", def.category);
        let own = saved.get(def.key).or_else(|| saved.get(&category)).copied().unwrap_or_else(|| defaults(def));
        items.push(view(def.key, own));
    }
    Ok(items)
}

pub fn valid_key(key: &str, audience: &str) -> bool {
    key == MASTER_KEY || catalog::find(key).is_some_and(|def| def.audience == audience)
}

pub async fn upsert(pool: &PgPool, user_id: &str, audience: &str, event_key: &str, channels: Channels) -> Result<()> {
    if !valid_key(event_key, audience) {
        return Err(Error::bad_request(PREFERENCE_KEY_INVALID));
    }
    sqlx::query(
        "INSERT INTO notification_event_preferences (user_id, event_key, in_app, push, email, updated_at) VALUES ($1, $2, $3, $4, $5, now()) ON CONFLICT (user_id, event_key) DO UPDATE SET in_app = EXCLUDED.in_app, push = EXCLUDED.push, email = EXCLUDED.email, updated_at = now()",
    )
    .bind(user_id)
    .bind(event_key)
    .bind(channels.in_app)
    .bind(channels.push)
    .bind(channels.email)
    .execute(pool)
    .await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn all_off() -> Channels {
        Channels { in_app: false, push: false, email: false }
    }

    fn row(user: &str, key: &str, channels: Channels) -> Row {
        (user.to_string(), key.to_string(), channels)
    }

    #[test]
    fn missing_rows_fall_back_to_the_event_defaults() {
        let def = catalog::find(catalog::RESERVATION_ACCEPTED_GUEST).unwrap();
        let resolved = resolve(&[], &["u1".to_string()], def);
        assert_eq!(resolved["u1"], Channels { in_app: true, push: true, email: true });
    }

    #[test]
    fn event_rule_beats_category_rule() {
        let def = catalog::find(catalog::MESSAGE_OWNER).unwrap();
        let rows = vec![
            row("u1", "category:stays", Channels { in_app: true, push: false, email: false }),
            row("u1", def.key, Channels { in_app: true, push: true, email: true }),
        ];
        assert_eq!(resolve(&rows, &["u1".to_string()], def)["u1"], Channels::ALL_ON);
        assert!(!resolve(&rows[..1], &["u1".to_string()], def)["u1"].push);
    }

    #[test]
    fn master_switch_turns_a_medium_off_for_every_event() {
        let def = catalog::find(catalog::MESSAGE_OWNER).unwrap();
        let rows = vec![
            row("u1", MASTER_KEY, Channels { in_app: true, push: false, email: false }),
            row("u1", def.key, Channels::ALL_ON),
        ];
        let resolved = resolve(&rows, &["u1".to_string(), "u2".to_string()], def);
        assert_eq!(resolved["u1"], Channels { in_app: true, push: false, email: false });
        assert!(resolved["u2"].push);
    }

    #[test]
    fn urgent_events_respect_every_opt_out() {
        let def = catalog::find(catalog::PROPERTY_SUSPENDED_OWNER).unwrap();
        let rows = vec![row("u1", MASTER_KEY, all_off())];
        assert_eq!(resolve(&rows, &["u1".to_string()], def)["u1"], all_off());
    }

    #[test]
    fn keys_must_belong_to_the_audience() {
        assert!(valid_key("*", "guest"));
        assert!(valid_key("stay.message.owner", "owner"));
        assert!(!valid_key("stay.message.owner", "guest"));
        assert!(!valid_key("category:stays", "owner"));
        assert!(!valid_key("order.created.merchant", "owner"));
    }
}
