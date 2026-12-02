CREATE TABLE seller_trust (
    owner_id text PRIMARY KEY REFERENCES owners (id),
    verification_level text NOT NULL DEFAULT 'NONE' CHECK (verification_level IN ('NONE', 'PHONE', 'ID', 'BUSINESS')),
    strikes integer NOT NULL DEFAULT 0 CHECK (strikes >= 0),
    limited_until timestamptz,
    response_rate numeric(5, 2) CHECK (response_rate IS NULL OR response_rate BETWEEN 0 AND 100),
    response_sample integer NOT NULL DEFAULT 0 CHECK (response_sample >= 0),
    recalculated_at timestamptz,
    updated_by text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX seller_trust_limited_idx ON seller_trust (limited_until) WHERE limited_until IS NOT NULL;
CREATE INDEX seller_trust_level_idx ON seller_trust (verification_level, owner_id);

CREATE TABLE seller_trust_events (
    id text PRIMARY KEY,
    owner_id text NOT NULL REFERENCES owners (id),
    kind text NOT NULL CHECK (kind IN ('STRIKE', 'VERIFICATION', 'LIMIT')),
    reason_code text CHECK (reason_code IS NULL OR reason_code ~ '^[A-Z][A-Z0-9_]{1,39}$'),
    note varchar(500) NOT NULL DEFAULT '',
    level text CHECK (level IS NULL OR level IN ('NONE', 'PHONE', 'ID', 'BUSINESS')),
    listing_id text REFERENCES listings (id) ON DELETE SET NULL,
    expires_at timestamptz,
    revoked_at timestamptz,
    revoked_by text,
    created_by text,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (kind <> 'VERIFICATION' OR level IS NOT NULL),
    CHECK (kind <> 'STRIKE' OR (reason_code IS NOT NULL AND expires_at IS NOT NULL)),
    CHECK ((revoked_at IS NULL) = (revoked_by IS NULL))
);

CREATE INDEX seller_trust_events_owner_idx ON seller_trust_events (owner_id, created_at DESC, id);
CREATE INDEX seller_trust_events_active_strikes_idx ON seller_trust_events (owner_id, expires_at)
    WHERE kind = 'STRIKE' AND revoked_at IS NULL;

INSERT INTO seller_trust (owner_id, verification_level)
SELECT o.id,
       CASE WHEN EXISTS (
           SELECT 1 FROM owner_members m JOIN identity_users u ON u.id = m.user_id
           WHERE m.owner_id = o.id AND m.status = 'ACTIVE' AND u.phone_verified_at IS NOT NULL
       ) THEN 'PHONE' ELSE 'NONE' END
FROM owners o
ON CONFLICT (owner_id) DO NOTHING;

CREATE FUNCTION owners_seller_trust_insert() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO seller_trust (owner_id) VALUES (NEW.id) ON CONFLICT (owner_id) DO NOTHING;
    RETURN NEW;
END;
$$;

CREATE TRIGGER owners_seller_trust_insert AFTER INSERT ON owners
    FOR EACH ROW EXECUTE FUNCTION owners_seller_trust_insert();

CREATE FUNCTION seller_trust_badge(target_owner text) RETURNS text
LANGUAGE sql STABLE
AS $$
    SELECT CASE t.verification_level
        WHEN 'BUSINESS' THEN 'BUSINESS'
        WHEN 'ID' THEN 'VERIFIED'
        WHEN 'PHONE' THEN 'PHONE'
        ELSE NULL
    END
    FROM seller_trust t
    WHERE t.owner_id = target_owner
$$;
