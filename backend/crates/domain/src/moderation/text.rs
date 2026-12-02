fn fold(c: char) -> &'static str {
    match c {
        'à' | 'á' | 'â' | 'ã' | 'ä' | 'å' | 'À' | 'Á' | 'Â' | 'Ã' | 'Ä' | 'Å' => "a",
        'ç' | 'Ç' => "c",
        'è' | 'é' | 'ê' | 'ë' | 'È' | 'É' | 'Ê' | 'Ë' => "e",
        'ì' | 'í' | 'î' | 'ï' | 'Ì' | 'Í' | 'Î' | 'Ï' => "i",
        'ñ' | 'Ñ' => "n",
        'ò' | 'ó' | 'ô' | 'õ' | 'ö' | 'Ò' | 'Ó' | 'Ô' | 'Õ' | 'Ö' => "o",
        'ù' | 'ú' | 'û' | 'ü' | 'Ù' | 'Ú' | 'Û' | 'Ü' => "u",
        'ý' | 'ÿ' | 'Ý' => "y",
        'œ' | 'Œ' => "oe",
        'æ' | 'Æ' => "ae",
        _ => "",
    }
}

pub fn normalize(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut pending_space = false;
    for c in text.chars() {
        let folded = fold(c);
        let mapped: Vec<char> = if folded.is_empty() { c.to_lowercase().collect() } else { folded.chars().collect() };
        for m in mapped {
            if m.is_alphanumeric() {
                if pending_space && !out.is_empty() {
                    out.push(' ');
                }
                pending_space = false;
                out.push(m);
            } else {
                pending_space = true;
            }
        }
    }
    out
}

pub fn contains_phrase(haystack: &str, needle: &str) -> bool {
    let needle = normalize(needle);
    if needle.is_empty() {
        return false;
    }
    format!(" {} ", normalize(haystack)).contains(&format!(" {needle} "))
}

pub fn has_phone(text: &str) -> bool {
    let chars: Vec<char> = text.chars().collect();
    let mut index = 0;
    while index < chars.len() {
        let current = chars[index];
        let plus = current == '+' && chars.get(index + 1).is_some_and(char::is_ascii_digit);
        if !current.is_ascii_digit() && !plus {
            index += 1;
            continue;
        }
        let mut digits = String::new();
        let mut cursor = if plus { index + 1 } else { index };
        let mut gap = false;
        while cursor < chars.len() {
            let next = chars[cursor];
            if next.is_ascii_digit() {
                digits.push(next);
                gap = false;
            } else if matches!(next, ' ' | '.' | '-' | '(' | ')' | '/') && !digits.is_empty() && !gap {
                gap = true;
            } else {
                break;
            }
            cursor += 1;
        }
        if is_phone(plus, &digits) {
            return true;
        }
        index = cursor.max(index + 1);
    }
    false
}

fn is_phone(plus: bool, digits: &str) -> bool {
    let length = digits.len();
    if plus {
        return (9..=15).contains(&length);
    }
    if digits.starts_with("00") {
        return (11..=17).contains(&length);
    }
    if digits.starts_with("243") {
        return length == 12;
    }
    digits.starts_with('0') && (10..=11).contains(&length)
}

const TLDS: &[&str] = &[
    "com", "net", "org", "cd", "io", "co", "app", "me", "info", "biz", "xyz", "link", "shop", "site", "online", "store", "ly",
];
const HOSTS: &[&str] = &["wa.me", "t.me", "bit.ly", "facebook.com", "instagram.com", "tiktok.com"];

pub fn has_link(text: &str) -> bool {
    text.split_whitespace().any(|raw| {
        let token = raw
            .trim_matches(|c: char| !c.is_alphanumeric() && c != '/' && c != '@')
            .to_lowercase();
        if token.contains("://") || token.starts_with("www.") || (token.contains('@') && token.contains('.')) {
            return true;
        }
        if HOSTS.iter().any(|host| token.starts_with(host) || token.contains(&format!(".{host}"))) {
            return true;
        }
        let host = token.split('/').next().unwrap_or_default();
        let mut parts = host.rsplitn(2, '.');
        match (parts.next(), parts.next()) {
            (Some(tld), Some(label)) => {
                TLDS.contains(&tld)
                    && !label.is_empty()
                    && label.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '.')
            }
            _ => false,
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalize_folds_accents_case_and_punctuation() {
        assert_eq!(normalize("  Payer d’abord !! "), "payer d abord");
        assert_eq!(normalize("Frais de DOSSIER"), "frais de dossier");
        assert_eq!(normalize("Icloud verrouillé"), "icloud verrouille");
    }

    #[test]
    fn phrases_match_on_word_boundaries_only() {
        assert!(contains_phrase("Send via Western Union please", "western union"));
        assert!(contains_phrase("Payer d'abord SVP", "payer d’abord"));
        assert!(contains_phrase("frais de dossier: 50$", "frais de dossier"));
        assert!(!contains_phrase("moneygrams are not a thing", "moneygram"));
        assert!(!contains_phrase("anything", ""));
    }

    #[test]
    fn accents_are_ignored_both_ways() {
        assert!(contains_phrase("ICLOUD VERROUILLE", "icloud verrouillé"));
        assert!(contains_phrase("icloud verrouillé", "iCloud verrouille"));
    }

    #[test]
    fn phones_are_found_in_common_formats() {
        assert!(has_phone("Appelez le +243 810 400 100 maintenant"));
        assert!(has_phone("call 0810400100"));
        assert!(has_phone("whatsapp 081 040 0100"));
        assert!(has_phone("00243810400100"));
        assert!(has_phone("243810400100"));
    }

    #[test]
    fn prices_and_small_numbers_are_not_phones() {
        assert!(!has_phone("Prix 2 500 000 FC"));
        assert!(!has_phone("3 chambres, 2 salles de bain, 120 m2"));
        assert!(!has_phone("Année 2019, 45000 km"));
        assert!(!has_phone("10 000 000 de francs"));
    }

    #[test]
    fn links_and_emails_are_found() {
        assert!(has_link("Voir https://example.com/offre"));
        assert!(has_link("écrire à vendeur@mail.com"));
        assert!(has_link("visitez www.boutique.cd"));
        assert!(has_link("chat wa.me/243810400100"));
        assert!(has_link("mon site: monsite.shop"));
    }

    #[test]
    fn ordinary_text_has_no_link() {
        assert!(!has_link("Belle maison avec jardin. Contact par message."));
        assert!(!has_link("Prix: 2.5 millions, visite possible."));
        assert!(!has_link("etc. et caetera"));
    }
}
