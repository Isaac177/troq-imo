CREATE TABLE offers (
    id text PRIMARY KEY,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    owner_id text NOT NULL REFERENCES owners (id),
    property_id text NOT NULL REFERENCES stay_properties (id),
    offer_kind varchar(24) NOT NULL REFERENCES offer_kinds (code),
    status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
        'DRAFT', 'PENDING', 'LIVE', 'PAUSED', 'EXPIRED', 'REMOVED', 'REJECTED', 'CHANGES_REQUESTED'
    )),
    title_en varchar(160) NOT NULL DEFAULT '',
    title_fr varchar(160) NOT NULL DEFAULT '',
    description_en text NOT NULL DEFAULT '',
    description_fr text NOT NULL DEFAULT '',
    price_cdf bigint NOT NULL CHECK (price_cdf >= 0),
    price_period text NOT NULL,
    area_sqm numeric(10,2) CHECK (area_sqm IS NULL OR area_sqm >= 0),
    plot_area_sqm numeric(12,2) CHECK (plot_area_sqm IS NULL OR plot_area_sqm >= 0),
    bedrooms smallint CHECK (bedrooms IS NULL OR bedrooms >= 0),
    bathrooms smallint CHECK (bathrooms IS NULL OR bathrooms >= 0),
    rooms smallint CHECK (rooms IS NULL OR rooms >= 0),
    document_type varchar(40),
    expires_at timestamptz,
    published_at timestamptz,
    paused_at timestamptz,
    removed_at timestamptz,
    reminder_sent_at timestamptz,
    moderation_reason_code varchar(48),
    moderation_guidance text,
    version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT offers_price_period_check CHECK (
        (offer_kind = 'sale' AND price_period = 'ONE_TIME')
        OR (offer_kind = 'rent_long' AND price_period = 'MONTH')
        OR (offer_kind = 'rent_nightly' AND price_period = 'NIGHT')
    ),
    CONSTRAINT offers_removed_at_check CHECK ((status = 'REMOVED') = (removed_at IS NOT NULL)),
    CONSTRAINT offers_paused_at_check CHECK (paused_at IS NULL OR status IN ('PAUSED', 'REMOVED'))
);

CREATE UNIQUE INDEX offers_one_live_per_property_kind_idx
    ON offers (property_id, offer_kind) WHERE status = 'LIVE';

CREATE INDEX offers_public_kind_idx ON offers (city_id, status, offer_kind, published_at DESC);
CREATE INDEX offers_public_price_idx ON offers (city_id, status, price_cdf);
CREATE INDEX offers_public_bedrooms_idx ON offers (city_id, status, bedrooms);
CREATE INDEX offers_owner_status_idx ON offers (owner_id, status, updated_at DESC);
CREATE INDEX offers_property_idx ON offers (property_id);
CREATE INDEX offers_expiry_idx ON offers (expires_at) WHERE status = 'LIVE';
CREATE INDEX offers_reminder_idx ON offers (expires_at)
    WHERE status = 'LIVE' AND reminder_sent_at IS NULL;

CREATE TABLE offer_media (
    id text PRIMARY KEY,
    offer_id text NOT NULL REFERENCES offers (id) ON DELETE CASCADE,
    position integer NOT NULL CHECK (position >= 0),
    is_cover boolean NOT NULL DEFAULT false,
    alt_en varchar(200) NOT NULL DEFAULT '',
    alt_fr varchar(200) NOT NULL DEFAULT '',
    storage_key text,
    file_name text NOT NULL,
    mime_type varchar(80) NOT NULL,
    size_bytes integer NOT NULL DEFAULT 0 CHECK (size_bytes >= 0),
    status text NOT NULL DEFAULT 'READY' CHECK (status IN ('READY', 'REJECTED')),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (offer_id, position)
);

CREATE UNIQUE INDEX offer_media_one_cover_idx ON offer_media (offer_id) WHERE is_cover;
CREATE INDEX offer_media_offer_idx ON offer_media (offer_id, position);

CREATE TABLE offer_threads (
    id text PRIMARY KEY,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    offer_id text NOT NULL REFERENCES offers (id) ON DELETE CASCADE,
    owner_id text NOT NULL REFERENCES owners (id),
    buyer_user_id text NOT NULL REFERENCES identity_users (id),
    created_at timestamptz NOT NULL DEFAULT now(),
    last_message_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (offer_id, buyer_user_id)
);

CREATE INDEX offer_threads_owner_idx ON offer_threads (owner_id, last_message_at DESC);
CREATE INDEX offer_threads_buyer_idx ON offer_threads (buyer_user_id, last_message_at DESC);

CREATE TABLE offer_messages (
    id text PRIMARY KEY,
    thread_id text NOT NULL REFERENCES offer_threads (id) ON DELETE CASCADE,
    sender_role text NOT NULL CHECK (sender_role IN ('BUYER', 'OWNER')),
    sender_user_id text NOT NULL REFERENCES identity_users (id),
    body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
    created_at timestamptz NOT NULL DEFAULT now(),
    read_at timestamptz
);

CREATE INDEX offer_messages_thread_idx ON offer_messages (thread_id, created_at, id);

CREATE TABLE offer_contact_reveals (
    id text PRIMARY KEY,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    offer_id text NOT NULL REFERENCES offers (id) ON DELETE CASCADE,
    user_id text NOT NULL REFERENCES identity_users (id),
    revealed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX offer_contact_reveals_offer_idx ON offer_contact_reveals (offer_id);
CREATE INDEX offer_contact_reveals_offer_user_idx ON offer_contact_reveals (offer_id, user_id);

CREATE TABLE offer_reports (
    id text PRIMARY KEY,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    offer_id text NOT NULL REFERENCES offers (id) ON DELETE CASCADE,
    reporter_user_id text NOT NULL REFERENCES identity_users (id),
    reason_code text NOT NULL CHECK (reason_code IN (
        'SPAM', 'FRAUD', 'WRONG_CATEGORY', 'SOLD', 'OFFENSIVE', 'OTHER'
    )),
    note varchar(500) NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'REVIEWED', 'DISMISSED')),
    resolution_note varchar(500) NOT NULL DEFAULT '',
    resolved_by text REFERENCES identity_users (id),
    resolved_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((status = 'OPEN') = (resolved_by IS NULL AND resolved_at IS NULL))
);

CREATE UNIQUE INDEX offer_reports_one_open_idx
    ON offer_reports (reporter_user_id, offer_id) WHERE status = 'OPEN';
CREATE INDEX offer_reports_status_idx ON offer_reports (city_id, status, created_at DESC);
CREATE INDEX offer_reports_offer_idx ON offer_reports (offer_id);

ALTER TABLE owners ADD COLUMN whatsapp_number varchar(20);
ALTER TABLE owners ADD CONSTRAINT owners_whatsapp_number_check
    CHECK (whatsapp_number IS NULL OR whatsapp_number ~ '^\+[0-9]{8,15}$');
