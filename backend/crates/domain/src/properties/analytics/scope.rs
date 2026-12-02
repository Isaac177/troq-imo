use chrono::NaiveDate;

#[derive(Clone, Copy)]
pub struct Scope<'a> {
    pub city: &'a str,
    pub owner_id: Option<&'a str>,
    pub property_id: Option<&'a str>,
    pub offer_id: Option<&'a str>,
    pub timezone: &'a str,
    pub from: NaiveDate,
    pub to: NaiveDate,
}

pub const OFFERS: &str = "o.city_id = $1 AND ($2::text IS NULL OR o.owner_id = $2) AND ($3::text IS NULL OR o.property_id = $3) AND ($4::text IS NULL OR o.id = $4)";
pub const ENGAGEMENT_DAYS: &str = "d.day BETWEEN $6::date AND $7::date";
pub const EVENT_DAYS: &str = "e.day BETWEEN $6::date AND $7::date";
pub const REVEAL_DAYS: &str = "(r.revealed_at AT TIME ZONE $5::text)::date BETWEEN $6::date AND $7::date";
pub const THREAD_DAYS: &str = "(t.created_at AT TIME ZONE $5::text)::date BETWEEN $6::date AND $7::date";
