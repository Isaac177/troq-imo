use kernel::error::{Error, ErrorCode, Result};
use serde_json::{json, Map, Value};

use crate::catalog::messages::{
    ATTRIBUTE_DEPENDENCY_INVALID, ATTRIBUTE_OPTION_INVALID, ATTRIBUTE_OUT_OF_RANGE, ATTRIBUTE_PATTERN_INVALID,
    ATTRIBUTE_REQUIRED, ATTRIBUTE_TYPE_INVALID, ATTRIBUTE_UNKNOWN,
};

#[derive(Debug, Clone, PartialEq)]
pub struct Violation {
    pub code: ErrorCode,
    pub key: String,
    pub kind: Option<&'static str>,
    pub bound: Option<f64>,
}

impl Violation {
    fn new(code: ErrorCode, key: &str) -> Self {
        Self { code, key: key.to_string(), kind: None, bound: None }
    }

    pub fn unknown(key: &str) -> Self {
        Self::new(ATTRIBUTE_UNKNOWN, key)
    }

    pub fn required(key: &str) -> Self {
        Self::new(ATTRIBUTE_REQUIRED, key)
    }

    pub fn type_invalid(key: &str) -> Self {
        Self::new(ATTRIBUTE_TYPE_INVALID, key)
    }

    pub fn option_invalid(key: &str) -> Self {
        Self::new(ATTRIBUTE_OPTION_INVALID, key)
    }

    pub fn dependency(key: &str) -> Self {
        Self::new(ATTRIBUTE_DEPENDENCY_INVALID, key)
    }

    pub fn pattern(key: &str) -> Self {
        Self::new(ATTRIBUTE_PATTERN_INVALID, key)
    }

    pub fn out_of_range(key: &str, kind: &'static str, bound: Option<f64>) -> Self {
        Self { code: ATTRIBUTE_OUT_OF_RANGE, key: key.to_string(), kind: Some(kind), bound }
    }

    pub fn params(&self) -> Value {
        let mut params = Map::new();
        params.insert("key".to_string(), json!(self.key));
        if let Some(kind) = self.kind {
            params.insert("kind".to_string(), json!(kind));
            if let Some(bound) = self.bound {
                params.insert(kind.to_string(), json!(bound));
            }
        }
        Value::Object(params)
    }

    fn detail(&self) -> Value {
        let mut detail = self.params();
        detail["code"] = json!(self.code.as_str());
        detail
    }
}

pub fn into_result(violations: Vec<Violation>) -> Result<()> {
    let Some(first) = violations.first() else { return Ok(()) };
    let mut params = first.params();
    params["violations"] = Value::Array(violations.iter().map(Violation::detail).collect());
    Err(Error::bad_request(first.code).with_params(params))
}
