CREATE TABLE offer_revisions (
    id text PRIMARY KEY,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    owner_id text NOT NULL REFERENCES owners (id),
    offer_id text NOT NULL REFERENCES offers (id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'SUPERSEDED')),
    title_en varchar(160) NOT NULL DEFAULT '',
    title_fr varchar(160) NOT NULL DEFAULT '',
    description_en text NOT NULL DEFAULT '',
    description_fr text NOT NULL DEFAULT '',
    price_cdf bigint CHECK (price_cdf IS NULL OR price_cdf >= 0),
    price_on_request boolean NOT NULL DEFAULT false,
    price_period text NOT NULL,
    area_sqm numeric(10,2) CHECK (area_sqm IS NULL OR area_sqm >= 0),
    plot_area_sqm numeric(12,2) CHECK (plot_area_sqm IS NULL OR plot_area_sqm >= 0),
    bedrooms smallint CHECK (bedrooms IS NULL OR bedrooms >= 0),
    bathrooms smallint CHECK (bathrooms IS NULL OR bathrooms >= 0),
    rooms smallint CHECK (rooms IS NULL OR rooms >= 0),
    document_type varchar(40),
    proposed_by_user_id text NOT NULL REFERENCES identity_users (id),
    decided_by_user_id text REFERENCES identity_users (id),
    decision_reason_code varchar(48),
    decision_guidance text,
    decided_at timestamptz,
    version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT offer_revisions_price_check CHECK (
        (price_on_request AND price_cdf IS NULL)
        OR (NOT price_on_request AND price_cdf IS NOT NULL)
    )
);

CREATE UNIQUE INDEX offer_revisions_one_pending_idx ON offer_revisions (offer_id) WHERE status = 'PENDING';
CREATE INDEX offer_revisions_offer_idx ON offer_revisions (offer_id, created_at DESC, id);
CREATE INDEX offer_revisions_city_status_idx ON offer_revisions (city_id, status, created_at DESC, id);

CREATE TABLE offer_revision_media (
    id text PRIMARY KEY,
    revision_id text NOT NULL REFERENCES offer_revisions (id) ON DELETE CASCADE,
    live_media_id text REFERENCES offer_media (id) ON DELETE SET NULL,
    position integer NOT NULL CHECK (position >= 0),
    is_cover boolean NOT NULL DEFAULT false,
    alt_en varchar(200) NOT NULL DEFAULT '',
    alt_fr varchar(200) NOT NULL DEFAULT '',
    storage_key text,
    file_name text NOT NULL,
    mime_type varchar(80) NOT NULL,
    size_bytes integer NOT NULL DEFAULT 0 CHECK (size_bytes >= 0),
    status text NOT NULL DEFAULT 'READY' CHECK (status IN ('READY', 'REJECTED')),
    source_property_media_id text,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (revision_id, position)
);

CREATE UNIQUE INDEX offer_revision_media_one_cover_idx ON offer_revision_media (revision_id) WHERE is_cover;
CREATE INDEX offer_revision_media_revision_idx ON offer_revision_media (revision_id, position);
