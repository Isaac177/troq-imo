use kernel::error::{Error, Result};

use crate::properties::messages::DECISION_UNKNOWN;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Decision {
    Approve,
    RequestChanges,
    Reject,
}

impl Decision {
    pub fn parse(value: &str) -> Result<Self> {
        match value {
            "APPROVE" => Ok(Self::Approve),
            "REQUEST_CHANGES" => Ok(Self::RequestChanges),
            "REJECT" => Ok(Self::Reject),
            _ => Err(Error::bad_request(DECISION_UNKNOWN)),
        }
    }
}
