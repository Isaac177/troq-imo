use kernel::error::{Error, Result};
use kernel::numbering::NumberScope;

use super::messages::TRASH_KIND_INVALID;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    Owner,
    Property,
    Post,
}

impl Kind {
    pub fn parse(code: &str) -> Result<Self> {
        match code {
            "owner" => Ok(Self::Owner),
            "property" => Ok(Self::Property),
            "post" => Ok(Self::Post),
            _ => Err(Error::bad_request(TRASH_KIND_INVALID)),
        }
    }

    pub fn code(self) -> &'static str {
        match self {
            Self::Owner => "owner",
            Self::Property => "property",
            Self::Post => "post",
        }
    }

    pub fn table(self) -> &'static str {
        match self {
            Self::Owner => "owners",
            Self::Property => "assets",
            Self::Post => "listings",
        }
    }

    pub fn scope(self) -> NumberScope {
        match self {
            Self::Owner => NumberScope::Owner,
            Self::Property => NumberScope::Property,
            Self::Post => NumberScope::Post,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn codes_round_trip_and_unknown_codes_are_rejected() {
        for kind in [Kind::Owner, Kind::Property, Kind::Post] {
            assert_eq!(Kind::parse(kind.code()).unwrap(), kind);
        }
        assert!(Kind::parse("stay").is_err());
    }

    #[test]
    fn tables_match_the_schema() {
        assert_eq!(Kind::Owner.table(), "owners");
        assert_eq!(Kind::Property.table(), "assets");
        assert_eq!(Kind::Post.table(), "listings");
    }
}
