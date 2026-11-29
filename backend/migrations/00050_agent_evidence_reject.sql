ALTER TABLE agent_evidence DROP CONSTRAINT agent_evidence_status_check;
ALTER TABLE agent_evidence ADD CONSTRAINT agent_evidence_status_check
    CHECK (status IN ('PROPOSED', 'CONFIRMED', 'REJECTED', 'REPLACED'));
ALTER TABLE agent_evidence ADD COLUMN replacement text;
