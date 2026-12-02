CREATE TABLE listing_engagement_events (
    listing_id text NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    session_id text NOT NULL,
    event_type text NOT NULL CHECK (event_type IN ('IMPRESSION', 'VIEW', 'DWELL', 'GALLERY', 'SCROLL', 'SHARE')),
    day date NOT NULL,
    city_id text NOT NULL,
    visitor_id text NOT NULL,
    value integer NOT NULL DEFAULT 0 CHECK (value >= 0),
    source text CHECK (source IS NULL OR source IN ('SEARCH', 'DIRECT', 'SHARE', 'SOCIAL', 'EXTERNAL')),
    device text CHECK (device IS NULL OR device IN ('MOBILE', 'TABLET', 'DESKTOP')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (listing_id, session_id, event_type, day)
) PARTITION BY RANGE (day);

CREATE INDEX listing_engagement_events_visitor_idx ON listing_engagement_events (day, listing_id, event_type, visitor_id);

CREATE TABLE listing_engagement_events_default PARTITION OF listing_engagement_events DEFAULT;

CREATE FUNCTION engagement_partition_name(p_month date) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
    SELECT 'listing_engagement_events_p' || to_char(p_month, 'YYYYMM')
$$;

CREATE FUNCTION ensure_engagement_partitions(p_months_ahead integer, p_months_back integer DEFAULT 0)
RETURNS SETOF text
LANGUAGE plpgsql AS $$
DECLARE
    first_month date := (date_trunc('month', current_date) - make_interval(months => GREATEST(p_months_back, 0)))::date;
    last_month date := (date_trunc('month', current_date) + make_interval(months => GREATEST(p_months_ahead, 0)))::date;
    month_start date;
    month_end date;
    part text;
BEGIN
    month_start := first_month;
    WHILE month_start <= last_month LOOP
        part := engagement_partition_name(month_start);
        month_end := (month_start + interval '1 month')::date;
        IF to_regclass(part) IS NULL THEN
            IF EXISTS (SELECT 1 FROM listing_engagement_events_default WHERE day >= month_start AND day < month_end) THEN
                EXECUTE format('CREATE TABLE %I (LIKE listing_engagement_events INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)', part);
                EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I CHECK (day >= %L AND day < %L)', part, part || '_range_check', month_start, month_end);
                EXECUTE format(
                    'WITH moved AS (DELETE FROM listing_engagement_events_default WHERE day >= %L AND day < %L RETURNING *) INSERT INTO %I SELECT * FROM moved',
                    month_start, month_end, part
                );
                EXECUTE format('ALTER TABLE listing_engagement_events ATTACH PARTITION %I FOR VALUES FROM (%L) TO (%L)', part, month_start, month_end);
            ELSE
                EXECUTE format('CREATE TABLE %I PARTITION OF listing_engagement_events FOR VALUES FROM (%L) TO (%L)', part, month_start, month_end);
            END IF;
            RETURN NEXT part;
        END IF;
        month_start := month_end;
    END LOOP;
    RETURN;
END
$$;

DO $$
DECLARE
    oldest date;
    months_back integer;
BEGIN
    SELECT min(created_at)::date INTO oldest FROM listing_engagement;
    months_back := GREATEST(
        4,
        COALESCE((EXTRACT(YEAR FROM age(date_trunc('month', current_date), date_trunc('month', oldest))) * 12
            + EXTRACT(MONTH FROM age(date_trunc('month', current_date), date_trunc('month', oldest))))::integer, 0) + 1
    );
    PERFORM ensure_engagement_partitions(3, months_back);
END
$$;

INSERT INTO listing_engagement_events (listing_id, session_id, event_type, day, city_id, visitor_id, value, source, device, created_at, updated_at)
SELECT e.listing_id, e.session_id, e.event_type,
    (e.created_at AT TIME ZONE COALESCE(c.timezone, 'UTC'))::date,
    e.city_id, e.visitor_id, e.value, e.source, e.device, e.created_at, e.updated_at
FROM listing_engagement e
LEFT JOIN cities c ON c.code = e.city_id;
