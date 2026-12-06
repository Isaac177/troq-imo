use chrono::NaiveDate;
use kernel::error::{Error, Result};
use sqlx::{Postgres, QueryBuilder};

use crate::messages::AGENT_RANGE_INVALID;

#[derive(Debug, Clone, Default)]
pub struct DayRange {
    pub from: Option<NaiveDate>,
    pub to: Option<NaiveDate>,
    pub timezone: String,
}

fn day(value: Option<&str>) -> Result<Option<NaiveDate>> {
    match value.map(str::trim).filter(|text| !text.is_empty()) {
        None => Ok(None),
        Some(text) => NaiveDate::parse_from_str(text, "%Y-%m-%d").map(Some).map_err(|_| Error::bad_request(AGENT_RANGE_INVALID)),
    }
}

impl DayRange {
    pub fn parse(from: Option<&str>, to: Option<&str>, timezone: &str) -> Result<Self> {
        let range = Self { from: day(from)?, to: day(to)?, timezone: timezone.to_owned() };
        if let (Some(start), Some(end)) = (range.from, range.to) {
            if end < start {
                return Err(Error::bad_request(AGENT_RANGE_INVALID));
            }
        }
        Ok(range)
    }

    pub fn push(&self, builder: &mut QueryBuilder<'_, Postgres>, column: &str) {
        if let Some(from) = self.from {
            builder.push(format!(" AND ({column} AT TIME ZONE ")).push_bind(self.timezone.clone()).push(")::date >= ").push_bind(from);
        }
        if let Some(to) = self.to {
            builder.push(format!(" AND ({column} AT TIME ZONE ")).push_bind(self.timezone.clone()).push(")::date <= ").push_bind(to);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_days_and_rejects_bad_or_reversed_ranges() {
        let range = DayRange::parse(Some("2026-11-01"), Some("2026-11-30"), "Africa/Lubumbashi").unwrap();
        assert_eq!(range.from, NaiveDate::from_ymd_opt(2026, 11, 1));
        assert!(DayRange::parse(Some("11/01/2026"), None, "UTC").is_err());
        assert!(DayRange::parse(Some("2026-12-01"), Some("2026-11-01"), "UTC").is_err());
        assert!(DayRange::parse(None, None, "UTC").unwrap().from.is_none());
    }
}
