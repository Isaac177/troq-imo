CREATE TABLE report_reasons (
    code text PRIMARY KEY CHECK (code ~ '^[A-Z][A-Z0-9_]{1,39}$'),
    category_path text CHECK (category_path IS NULL OR category_path ~ '^[a-z0-9]+(-[a-z0-9]+)*(/[a-z0-9]+(-[a-z0-9]+)*)*$'),
    position integer NOT NULL DEFAULT 0 CHECK (position >= 0),
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX report_reasons_category_idx ON report_reasons (category_path, position, code) WHERE active;

INSERT INTO report_reasons (code, category_path, position) VALUES
    ('SPAM', NULL, 10),
    ('FRAUD', NULL, 20),
    ('OFFENSIVE', NULL, 30),
    ('WRONG_CATEGORY', NULL, 40),
    ('SOLD', NULL, 50),
    ('OTHER', NULL, 900),
    ('ODOMETER_FRAUD', 'vehicles', 100),
    ('STOLEN', 'vehicles', 110),
    ('ASKS_FEE', 'jobs', 100),
    ('ILLEGAL_SPECIES', 'animals', 100),
    ('FAKE_TICKET', 'hobbies/tickets-events', 100),
    ('COUNTERFEIT', 'electronics', 100)
ON CONFLICT (code) DO NOTHING;

DO $$
DECLARE
    item record;
BEGIN
    FOR item IN
        SELECT k.conname
        FROM pg_constraint k
        JOIN pg_class c ON c.oid = k.conrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = current_schema()
        WHERE c.relname = 'listing_reports' AND k.contype = 'c'
          AND pg_get_constraintdef(k.oid) ILIKE '%reason_code%'
          AND pg_get_constraintdef(k.oid) NOT ILIKE '%status%'
    LOOP
        EXECUTE format('ALTER TABLE listing_reports DROP CONSTRAINT %I', item.conname);
    END LOOP;
END
$$;

ALTER TABLE listing_reports
    ADD CONSTRAINT listing_reports_reason_code_fkey FOREIGN KEY (reason_code) REFERENCES report_reasons (code);
