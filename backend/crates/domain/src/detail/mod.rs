mod engine;
mod types;

pub use engine::{counts, find, rows, scoped_counts, scoped_rows, Section};
pub use types::{DetailOverview, SectionPage, SectionQuery};

#[macro_export]
macro_rules! record_number_sql {
    ($letter:literal, $alias:literal) => {
        concat!("'", $letter, "' || CASE ", $alias, ".city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(", $alias, ".record_number::text, 5, '0')")
    };
}

#[macro_export]
macro_rules! person_sql {
    ($alias:literal) => {
        concat!("NULLIF(trim(concat_ws(' ', ", $alias, ".first_name, ", $alias, ".last_name)), '')")
    };
}

#[macro_export]
macro_rules! title_sql {
    ($alias:literal) => {
        concat!("COALESCE(NULLIF(listing_title(", $alias, ", 'en'), ''), NULLIF(listing_title(", $alias, ", 'fr'), ''), ", $alias, ".id)")
    };
}
