CREATE TABLE offer_engagement (
    id text PRIMARY KEY,
    city_id text NOT NULL,
    offer_id text NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
    session_id text NOT NULL,
    visitor_id text NOT NULL,
    event_type text NOT NULL CHECK (event_type IN ('IMPRESSION', 'VIEW', 'DWELL', 'GALLERY', 'SCROLL', 'SHARE')),
    value integer NOT NULL DEFAULT 0 CHECK (value >= 0),
    source text CHECK (source IS NULL OR source IN ('SEARCH', 'DIRECT', 'SHARE', 'SOCIAL', 'EXTERNAL')),
    device text CHECK (device IS NULL OR device IN ('MOBILE', 'TABLET', 'DESKTOP')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (offer_id, session_id, event_type)
);

CREATE INDEX offer_engagement_offer_time_idx ON offer_engagement (offer_id, created_at);
CREATE INDEX offer_engagement_offer_type_time_idx ON offer_engagement (offer_id, event_type, created_at);
CREATE INDEX offer_engagement_offer_visitor_idx ON offer_engagement (offer_id, visitor_id);
CREATE INDEX offer_threads_offer_created_idx ON offer_threads (offer_id, created_at);
CREATE INDEX offer_contact_reveals_offer_time_idx ON offer_contact_reveals (offer_id, revealed_at);
