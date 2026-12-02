ALTER TABLE report_reasons
    ADD COLUMN name_en text NOT NULL DEFAULT '',
    ADD COLUMN name_fr text NOT NULL DEFAULT '';

UPDATE report_reasons r SET name_en = v.name_en, name_fr = v.name_fr
FROM (VALUES
    ('SPAM', 'Spam', 'Spam'),
    ('FRAUD', 'Fraud', 'Fraude'),
    ('OFFENSIVE', 'Offensive content', 'Contenu choquant'),
    ('WRONG_CATEGORY', 'Wrong category', 'Mauvaise catégorie'),
    ('SOLD', 'Already sold or rented', 'Déjà vendu ou loué'),
    ('OTHER', 'Other reason', 'Autre motif'),
    ('ODOMETER_FRAUD', 'Odometer tampering', 'Compteur kilométrique trafiqué'),
    ('STOLEN', 'Stolen vehicle', 'Véhicule volé'),
    ('ASKS_FEE', 'Asks for a fee to apply', 'Demande des frais pour postuler'),
    ('ILLEGAL_SPECIES', 'Protected or illegal species', 'Espèce protégée ou illégale'),
    ('FAKE_TICKET', 'Fake ticket', 'Faux billet'),
    ('COUNTERFEIT', 'Counterfeit item', 'Article contrefait')
) AS v(code, name_en, name_fr)
WHERE r.code = v.code;

UPDATE report_reasons SET name_en = initcap(replace(lower(code), '_', ' ')), name_fr = initcap(replace(lower(code), '_', ' '))
WHERE name_en = '';
