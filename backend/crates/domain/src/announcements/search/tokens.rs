const MAX_TOKENS: usize = 8;
const MAX_TOKEN_LEN: usize = 32;
const MAX_QUERY_LEN: usize = 120;

pub const FUZZY_MIN_LEN: usize = 4;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SearchTerms {
    pub tokens: Vec<String>,
}

fn fold(character: char, out: &mut String) {
    for lower in character.to_lowercase() {
        match lower {
            'à' | 'á' | 'â' | 'ã' | 'ä' | 'å' => out.push('a'),
            'ç' => out.push('c'),
            'è' | 'é' | 'ê' | 'ë' => out.push('e'),
            'ì' | 'í' | 'î' | 'ï' => out.push('i'),
            'ñ' => out.push('n'),
            'ò' | 'ó' | 'ô' | 'õ' | 'ö' => out.push('o'),
            'ù' | 'ú' | 'û' | 'ü' => out.push('u'),
            'ý' | 'ÿ' => out.push('y'),
            'œ' => out.push_str("oe"),
            'æ' => out.push_str("ae"),
            other if other.is_ascii_alphanumeric() => out.push(other),
            _ => out.push(' '),
        }
    }
}

impl SearchTerms {
    pub fn parse(raw: Option<&str>) -> Option<Self> {
        let text = raw?.trim();
        if text.is_empty() {
            return None;
        }
        let mut folded = String::new();
        for character in text.chars().take(MAX_QUERY_LEN) {
            fold(character, &mut folded);
        }
        let mut tokens: Vec<String> = Vec::new();
        for word in folded.split_whitespace() {
            let token: String = word.chars().take(MAX_TOKEN_LEN).collect();
            if !tokens.contains(&token) {
                tokens.push(token);
            }
            if tokens.len() == MAX_TOKENS {
                break;
            }
        }
        if tokens.is_empty() {
            None
        } else {
            Some(Self { tokens })
        }
    }

    pub fn needle(&self) -> String {
        self.tokens.join(" ")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn tokens(raw: &str) -> Vec<String> {
        SearchTerms::parse(Some(raw)).map(|terms| terms.tokens).unwrap_or_default()
    }

    #[test]
    fn accents_case_and_punctuation_are_folded() {
        assert_eq!(tokens("  Maison d'hôtes À GOMA!  "), vec!["maison", "d", "hotes", "a", "goma"]);
        assert_eq!(tokens("Cœur de ville"), vec!["coeur", "de", "ville"]);
    }

    #[test]
    fn duplicate_tokens_collapse() {
        assert_eq!(tokens("studio Studio STUDIO"), vec!["studio"]);
    }

    #[test]
    fn nothing_searchable_is_none() {
        assert!(SearchTerms::parse(None).is_none());
        assert!(SearchTerms::parse(Some("   ")).is_none());
        assert!(SearchTerms::parse(Some("%%% ''' --")).is_none());
    }

    #[test]
    fn query_size_is_bounded() {
        let long = (0..40).map(|index| format!("word{index}")).collect::<Vec<_>>().join(" ");
        assert!(tokens(&long).len() <= MAX_TOKENS);
        assert!(tokens(&"x".repeat(500)).iter().all(|token| token.len() <= MAX_TOKEN_LEN));
    }

    #[test]
    fn needle_joins_tokens() {
        assert_eq!(SearchTerms::parse(Some("Katindo  Studio")).unwrap().needle(), "katindo studio");
    }
}
