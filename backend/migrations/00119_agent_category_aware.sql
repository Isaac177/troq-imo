ALTER TABLE agent_tasks
    ADD COLUMN category_id text REFERENCES categories (id);

ALTER TABLE agent_tasks ALTER COLUMN prompt_version SET DEFAULT 'v2';

CREATE INDEX agent_tasks_category_idx ON agent_tasks (category_id) WHERE category_id IS NOT NULL;

CREATE TABLE agent_category_profiles (
    category_id text PRIMARY KEY REFERENCES categories (id),
    min_description_words integer NOT NULL CHECK (min_description_words BETWEEN 0 AND 300),
    photo_focus text NOT NULL CHECK (char_length(photo_focus) BETWEEN 1 AND 800),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE agent_photo_attributes (
    category_id text NOT NULL REFERENCES categories (id),
    attribute_key text NOT NULL CHECK (attribute_key ~ '^[a-z][a-z0-9_]{1,63}$'),
    auto_accept_confidence real CHECK (auto_accept_confidence IS NULL OR (auto_accept_confidence > 0 AND auto_accept_confidence <= 1)),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (category_id, attribute_key)
);

CREATE INDEX agent_photo_attributes_key_idx ON agent_photo_attributes (attribute_key);
