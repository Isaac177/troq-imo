pub const LISTING_TYPES: &[&str] = &[
    "SELL", "RENT_LONG", "RENT_SHORT", "HIRE", "OFFER_SERVICE", "WANTED", "EXCHANGE", "GIVE_AWAY", "VACANCY", "RESUME",
];
pub const PRICE_MODELS: &[&str] = &["FIXED", "NEGOTIABLE", "FROM", "RANGE", "ON_REQUEST", "FREE", "EXCHANGE"];
pub const PRICE_PERIODS: &[&str] = &["ONE_TIME", "HOUR", "DAY", "NIGHT", "WEEK", "MONTH", "YEAR", "PER_UNIT"];
pub const CATEGORY_STATUSES: &[&str] = &["ACTIVE", "HIDDEN", "RETIRED"];
pub const MODERATION_LEVELS: &[&str] = &["LIGHT", "STANDARD", "STRICT"];
pub const CONTACT_MODES: &[&str] = &["REVEAL", "REVEAL_SIGNED_IN", "IN_APP", "APPLY"];
pub const SELLER_TYPES: &[&str] = &["INDIVIDUAL", "BUSINESS"];
pub const VERTICAL_MODULES: &[&str] = &["RESERVATIONS", "APPLICATIONS", "QUOTES", "APPOINTMENTS", "VEHICLE_CHECKS"];
pub const UNITS: &[&str] = &[
    "m2", "m", "km", "cc", "kg", "g", "l", "ml", "hp", "gb", "inch", "hour", "year", "month", "day", "w", "wh", "va", "kva", "pct",
];
pub const RULE_TYPES: &[&str] = &[
    "BANNED_WORD", "PROHIBITED_ITEM", "PRICE_ANOMALY", "TICKET_FACE_VALUE", "CONTACT_IN_TEXT", "DUPLICATE_CHECK",
    "POSTING_VELOCITY", "VERIFICATION_REQUIRED",
];
pub const RULE_ACTIONS: &[&str] = &["REJECT", "FLAG", "ALLOW"];
pub const TRAVEL_ROOT: &str = "travel-stays";

pub fn contains(list: &[&str], value: &str) -> bool {
    list.contains(&value)
}

pub fn all_in(list: &[&str], values: &[String]) -> bool {
    values.iter().all(|value| contains(list, value))
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ValueType {
    Text,
    LongText,
    Integer,
    Decimal,
    Boolean,
    Choice,
    MultiChoice,
    Date,
    Year,
    Phone,
    Url,
    MoneyCdf,
    RangeInteger,
    RangeMoneyCdf,
}

impl ValueType {
    pub fn parse(value: &str) -> Option<Self> {
        Some(match value {
            "TEXT" => Self::Text,
            "LONG_TEXT" => Self::LongText,
            "INTEGER" => Self::Integer,
            "DECIMAL" => Self::Decimal,
            "BOOLEAN" => Self::Boolean,
            "CHOICE" => Self::Choice,
            "MULTI_CHOICE" => Self::MultiChoice,
            "DATE" => Self::Date,
            "YEAR" => Self::Year,
            "PHONE" => Self::Phone,
            "URL" => Self::Url,
            "MONEY_CDF" => Self::MoneyCdf,
            "RANGE_INTEGER" => Self::RangeInteger,
            "RANGE_MONEY_CDF" => Self::RangeMoneyCdf,
            _ => return None,
        })
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Text => "TEXT",
            Self::LongText => "LONG_TEXT",
            Self::Integer => "INTEGER",
            Self::Decimal => "DECIMAL",
            Self::Boolean => "BOOLEAN",
            Self::Choice => "CHOICE",
            Self::MultiChoice => "MULTI_CHOICE",
            Self::Date => "DATE",
            Self::Year => "YEAR",
            Self::Phone => "PHONE",
            Self::Url => "URL",
            Self::MoneyCdf => "MONEY_CDF",
            Self::RangeInteger => "RANGE_INTEGER",
            Self::RangeMoneyCdf => "RANGE_MONEY_CDF",
        }
    }

    pub fn is_choice(self) -> bool {
        matches!(self, Self::Choice | Self::MultiChoice)
    }

    pub fn is_numeric(self) -> bool {
        matches!(self, Self::Integer | Self::Decimal | Self::Year | Self::MoneyCdf | Self::RangeInteger | Self::RangeMoneyCdf)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Required {
    Always,
    OnPublish,
    Never,
}

impl Required {
    pub fn parse(value: &str) -> Option<Self> {
        match value {
            "ALWAYS" => Some(Self::Always),
            "ON_PUBLISH" => Some(Self::OnPublish),
            "NEVER" => Some(Self::Never),
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Always => "ALWAYS",
            Self::OnPublish => "ON_PUBLISH",
            Self::Never => "NEVER",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Filterable {
    None,
    Equals,
    Multi,
    Range,
    Boolean,
}

impl Filterable {
    pub fn parse(value: &str) -> Option<Self> {
        match value {
            "NONE" => Some(Self::None),
            "EQUALS" => Some(Self::Equals),
            "MULTI" => Some(Self::Multi),
            "RANGE" => Some(Self::Range),
            "BOOLEAN" => Some(Self::Boolean),
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::None => "NONE",
            Self::Equals => "EQUALS",
            Self::Multi => "MULTI",
            Self::Range => "RANGE",
            Self::Boolean => "BOOLEAN",
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn value_types_round_trip() {
        for name in [
            "TEXT", "LONG_TEXT", "INTEGER", "DECIMAL", "BOOLEAN", "CHOICE", "MULTI_CHOICE", "DATE", "YEAR", "PHONE", "URL",
            "MONEY_CDF", "RANGE_INTEGER", "RANGE_MONEY_CDF",
        ] {
            assert_eq!(ValueType::parse(name).unwrap().as_str(), name);
        }
        assert!(ValueType::parse("FLOAT").is_none());
    }

    #[test]
    fn required_and_filterable_round_trip() {
        for name in ["ALWAYS", "ON_PUBLISH", "NEVER"] {
            assert_eq!(Required::parse(name).unwrap().as_str(), name);
        }
        for name in ["NONE", "EQUALS", "MULTI", "RANGE", "BOOLEAN"] {
            assert_eq!(Filterable::parse(name).unwrap().as_str(), name);
        }
    }
}
