CREATE TABLE offer_kinds (
    code varchar(24) PRIMARY KEY CHECK (code ~ '^[a-z][a-z0-9_]*$'),
    name_en varchar(80) NOT NULL,
    name_fr varchar(80) NOT NULL,
    icon varchar(48) NOT NULL CHECK (icon ~ '^[A-Za-z0-9]+$'),
    sort_order integer NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO offer_kinds (code, name_en, name_fr, icon, sort_order) VALUES
    ('sale', 'For sale', 'À vendre', 'Tag', 10),
    ('rent_long', 'Long term rental', 'Location longue durée', 'CalendarClock', 20),
    ('rent_nightly', 'Nightly stay', 'Séjour à la nuit', 'MoonStar', 30)
ON CONFLICT (code) DO NOTHING;

CREATE TABLE property_types (
    code varchar(32) PRIMARY KEY CHECK (code ~ '^[A-Z][A-Z0-9_]*$'),
    name_en varchar(80) NOT NULL,
    name_fr varchar(80) NOT NULL,
    icon varchar(48) NOT NULL CHECK (icon ~ '^[A-Za-z0-9]+$'),
    sort_order integer NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true,
    fields text[] NOT NULL DEFAULT '{}'
        CHECK (fields <@ ARRAY['area', 'plotArea', 'bedrooms', 'bathrooms', 'rooms', 'documentType']::text[]),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE property_type_offer_kinds (
    property_type varchar(32) NOT NULL REFERENCES property_types (code),
    offer_kind varchar(24) NOT NULL REFERENCES offer_kinds (code),
    PRIMARY KEY (property_type, offer_kind)
);

CREATE INDEX property_type_offer_kinds_offer_kind_idx ON property_type_offer_kinds (offer_kind);

CREATE TABLE city_offer_kinds (
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    offer_kind varchar(24) NOT NULL REFERENCES offer_kinds (code),
    enabled boolean NOT NULL DEFAULT true,
    PRIMARY KEY (city_id, offer_kind)
);

ALTER TABLE stay_properties
    ADD COLUMN property_type varchar(32) REFERENCES property_types (code),
    ADD COLUMN area_sqm numeric(10,2) CHECK (area_sqm IS NULL OR area_sqm >= 0),
    ADD COLUMN plot_area_sqm numeric(12,2) CHECK (plot_area_sqm IS NULL OR plot_area_sqm >= 0),
    ADD COLUMN bedrooms smallint CHECK (bedrooms IS NULL OR bedrooms >= 0),
    ADD COLUMN bathrooms smallint CHECK (bathrooms IS NULL OR bathrooms >= 0),
    ADD COLUMN rooms smallint CHECK (rooms IS NULL OR rooms >= 0),
    ADD COLUMN document_type varchar(40);

CREATE INDEX stay_properties_property_type_idx ON stay_properties (property_type);
