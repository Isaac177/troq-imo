const VISIBLE_DIGITS: usize = 5;
const MIN_DIGITS: usize = 7;

pub fn mask_number(raw: &str) -> Option<String> {
    let trimmed = raw.trim();
    let plus = trimmed.starts_with('+');
    let digits: Vec<char> = trimmed.chars().filter(char::is_ascii_digit).collect();
    if digits.len() < MIN_DIGITS {
        return None;
    }
    let mut out = String::with_capacity(digits.len() + 1);
    if plus {
        out.push('+');
    }
    for (index, digit) in digits.iter().enumerate() {
        out.push(if index < VISIBLE_DIGITS { *digit } else { 'X' });
    }
    Some(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_prefix_stays_visible() {
        assert_eq!(mask_number("+243 991 234 567").as_deref(), Some("+24399XXXXXXX"));
        assert_eq!(mask_number("0991234567").as_deref(), Some("09912XXXXX"));
    }

    #[test]
    fn short_or_empty_numbers_give_no_mask() {
        assert!(mask_number("").is_none());
        assert!(mask_number("+24 3").is_none());
    }
}
