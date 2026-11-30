ALTER TABLE agent_questions
    ADD COLUMN input_kind text NOT NULL DEFAULT 'TEXT' CHECK (input_kind IN ('TEXT', 'NUMBER', 'SINGLE', 'MULTI')),
    ADD COLUMN options jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(options) = 'array'),
    ADD COLUMN unit varchar(16);
