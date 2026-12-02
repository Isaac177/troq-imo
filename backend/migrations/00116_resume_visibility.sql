CREATE TABLE resume_sharing (
    listing_id text PRIMARY KEY REFERENCES listings (id) ON DELETE CASCADE,
    share_contact boolean NOT NULL DEFAULT false,
    share_cv boolean NOT NULL DEFAULT false,
    updated_by text REFERENCES identity_users (id),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE resume_views (
    id text PRIMARY KEY,
    city_id text NOT NULL REFERENCES cities (code),
    resume_listing_id text NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    employer_owner_id text NOT NULL REFERENCES owners (id),
    viewer_user_id text NOT NULL REFERENCES identity_users (id),
    viewed_on date NOT NULL DEFAULT current_date,
    viewed_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT resume_views_daily_key UNIQUE (resume_listing_id, employer_owner_id, viewed_on)
);

CREATE INDEX resume_views_resume_idx ON resume_views (resume_listing_id, viewed_at DESC, id DESC);
CREATE INDEX resume_views_employer_idx ON resume_views (employer_owner_id, viewed_at DESC);
