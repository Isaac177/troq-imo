use kernel::error::{Error, ErrorCode};

pub fn conflict_or(error: sqlx::Error, code: ErrorCode) -> Error {
    match &error {
        sqlx::Error::Database(database) if database.is_unique_violation() => Error::conflict(code),
        _ => Error::from(error),
    }
}
