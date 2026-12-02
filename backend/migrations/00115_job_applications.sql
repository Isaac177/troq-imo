CREATE TABLE job_applications (
    id text PRIMARY KEY,
    city_id text NOT NULL REFERENCES cities (code),
    listing_id text NOT NULL REFERENCES listings (id),
    owner_id text NOT NULL REFERENCES owners (id),
    applicant_user_id text NOT NULL REFERENCES identity_users (id),
    resume_listing_id text REFERENCES listings (id),
    cover_message text NOT NULL DEFAULT '' CHECK (char_length(cover_message) <= 2000),
    cv_storage_key text,
    cv_file_name text,
    cv_mime_type text,
    cv_anonymised_at timestamptz,
    status text NOT NULL DEFAULT 'SUBMITTED' CHECK (
        status IN ('SUBMITTED', 'VIEWED', 'SHORTLISTED', 'INTERVIEW', 'REJECTED', 'HIRED', 'WITHDRAWN')
    ),
    status_note text CHECK (status_note IS NULL OR char_length(status_note) <= 1000),
    status_changed_at timestamptz NOT NULL DEFAULT now(),
    chat_conversation_id text REFERENCES chat_conversations (id) ON DELETE SET NULL,
    reminder_sent_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT job_applications_listing_applicant_key UNIQUE (listing_id, applicant_user_id),
    CONSTRAINT job_applications_cv_check CHECK (
        cv_storage_key IS NULL OR (cv_file_name IS NOT NULL AND cv_mime_type IS NOT NULL)
    ),
    CONSTRAINT job_applications_resume_distinct_check CHECK (
        resume_listing_id IS NULL OR resume_listing_id <> listing_id
    )
);

CREATE INDEX job_applications_owner_idx ON job_applications (owner_id, status, created_at DESC, id DESC);
CREATE INDEX job_applications_listing_idx ON job_applications (listing_id, created_at DESC, id DESC);
CREATE INDEX job_applications_applicant_idx ON job_applications (applicant_user_id, created_at DESC, id DESC);
CREATE INDEX job_applications_city_idx ON job_applications (city_id, created_at DESC, id DESC);
CREATE INDEX job_applications_resume_idx ON job_applications (resume_listing_id) WHERE resume_listing_id IS NOT NULL;
CREATE INDEX job_applications_reminder_idx ON job_applications (created_at) WHERE status = 'SUBMITTED' AND reminder_sent_at IS NULL;
CREATE INDEX job_applications_cv_retention_idx ON job_applications (created_at) WHERE cv_storage_key IS NOT NULL;

CREATE TABLE job_application_events (
    id text PRIMARY KEY,
    application_id text NOT NULL REFERENCES job_applications (id) ON DELETE CASCADE,
    actor_user_id text REFERENCES identity_users (id),
    actor_side text NOT NULL CHECK (actor_side IN ('CANDIDATE', 'EMPLOYER', 'SYSTEM')),
    from_status text CHECK (
        from_status IS NULL OR from_status IN ('SUBMITTED', 'VIEWED', 'SHORTLISTED', 'INTERVIEW', 'REJECTED', 'HIRED', 'WITHDRAWN')
    ),
    to_status text NOT NULL CHECK (
        to_status IN ('SUBMITTED', 'VIEWED', 'SHORTLISTED', 'INTERVIEW', 'REJECTED', 'HIRED', 'WITHDRAWN')
    ),
    note text CHECK (note IS NULL OR char_length(note) <= 1000),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX job_application_events_application_idx ON job_application_events (application_id, created_at, id);
