pub(crate) fn digits(text: &str) -> String {
    text.chars().filter(char::is_ascii_digit).collect()
}

const GROUP_SEPARATORS: [char; 5] = [' ', ',', '.', '\u{a0}', '\u{202f}'];

pub(crate) fn mentions_number(owner_text: &str, value: &str) -> bool {
    match decimal_of(value) {
        Some(decimal) => mentions_decimal(owner_text, &decimal),
        None => {
            let wanted = digits(value.split('.').next().unwrap_or(value));
            !wanted.is_empty() && grouped_numbers(owner_text).contains(&wanted)
        }
    }
}

fn decimal_of(value: &str) -> Option<String> {
    let (whole, fraction) = value.split_once('.')?;
    let fraction = fraction.trim_end_matches('0');
    let plain = |part: &str| !part.is_empty() && part.chars().all(|character| character.is_ascii_digit());
    (plain(whole) && plain(fraction)).then(|| format!("{whole}.{fraction}"))
}

fn mentions_decimal(owner_text: &str, decimal: &str) -> bool {
    owner_text.match_indices(decimal).any(|(start, _)| {
        let before = owner_text[..start].chars().next_back();
        let after = owner_text[start + decimal.len()..].chars().next();
        !before.is_some_and(|character| character.is_ascii_digit()) && !after.is_some_and(|character| character.is_ascii_digit())
    })
}

pub(crate) fn grouped_numbers(text: &str) -> Vec<String> {
    let chars: Vec<char> = text.chars().collect();
    let mut found = Vec::new();
    let mut index = 0;
    while index < chars.len() {
        if !chars[index].is_ascii_digit() {
            index += 1;
            continue;
        }
        let mut token = String::new();
        while index < chars.len() && chars[index].is_ascii_digit() {
            token.push(chars[index]);
            index += 1;
        }
        while let Some(group) = thousands_group(&chars, index) {
            token.push_str(&group);
            index += 4;
        }
        found.push(token);
    }
    found
}

pub(crate) fn thousands_group(chars: &[char], index: usize) -> Option<String> {
    if !GROUP_SEPARATORS.contains(chars.get(index)?) {
        return None;
    }
    let group: String = (1..=3).map(|offset| chars.get(index + offset).copied()).collect::<Option<String>>()?;
    if !group.chars().all(|character| character.is_ascii_digit()) {
        return None;
    }
    if chars.get(index + 4).is_some_and(char::is_ascii_digit) {
        return None;
    }
    Some(group)
}

#[cfg(test)]
mod tests {
    use super::mentions_number;

    #[test]
    fn list_separators_do_not_merge_numbers() {
        let owner = "address: Avenue du Lac, 35, 35m2, 1 bathroom,\nFloor area: 35 m². Bathrooms: 1";
        assert!(mentions_number(owner, "1"));
        assert!(mentions_number(owner, "35"));
        assert!(mentions_number("Bathrooms: 1", "1"));
        assert!(mentions_number("1, 2000 CDF", "2000"));
        assert!(!mentions_number("1, 2000 CDF", "12000"));
    }

    #[test]
    fn decimal_comma_is_not_read_as_a_decimal_value() {
        assert!(!mentions_number("Surface habitable 120,5 m2", "120.5"));
        assert!(mentions_number("Surface 120 m2", "120.00"));
    }

    #[test]
    fn typed_decimal_is_grounded_when_written_with_a_dot() {
        assert!(mentions_number("Surface 120.5 m2", "120.5"));
        assert!(!mentions_number("Surface 1120.5 m2", "120.5"));
        assert!(!mentions_number("Surface 120.55 m2", "120.5"));
    }
}
