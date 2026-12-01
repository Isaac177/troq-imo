use crate::city::City;

use super::scope::NumberScope;

pub fn city_letter(city: City) -> char {
    if city == City::GOMA {
        'G'
    } else {
        'K'
    }
}

pub fn format_number(scope: NumberScope, city: City, value: i64) -> String {
    format!("{}{}{:05}", scope.letter(), city_letter(city), value)
}

pub fn sql_display(scope: NumberScope, city_column: &str, value_column: &str) -> String {
    format!("'{}' || CASE {city_column} WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad({value_column}::text, 5, '0')", scope.letter())
}

pub fn format_for_city_code(scope: NumberScope, city_code: &str, value: i64) -> Option<String> {
    City::from_code(city_code).ok().map(|city| format_number(scope, city, value))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reservation_numbers_read_as_letter_pair_and_five_digits() {
        assert_eq!(format_number(NumberScope::Reservation, City::GOMA, 42), "RG00042");
        assert_eq!(format_number(NumberScope::Post, City::KIN, 7), "AK00007");
    }

    #[test]
    fn numbers_widen_past_five_digits_without_losing_the_prefix() {
        assert_eq!(format_number(NumberScope::Property, City::GOMA, 100_000), "PG100000");
    }

    #[test]
    fn every_scope_has_a_unique_letter() {
        let mut letters: Vec<char> = NumberScope::ALL.iter().map(|scope| scope.letter()).collect();
        letters.sort();
        letters.dedup();
        assert_eq!(letters.len(), NumberScope::ALL.len());
    }
}
