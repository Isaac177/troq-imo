CREATE TABLE kernel_number_counters (
    scope text NOT NULL,
    city_id text NOT NULL CHECK (city_id IN ('GOMA', 'KIN')),
    last_value bigint NOT NULL DEFAULT 0 CHECK (last_value >= 0),
    PRIMARY KEY (scope, city_id)
);

ALTER TABLE stay_reservations ADD COLUMN record_number bigint;
UPDATE stay_reservations t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY "createdAt", id) AS rn FROM stay_reservations) n
WHERE t.id = n.id;
ALTER TABLE stay_reservations ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX stay_reservations_record_number_key ON stay_reservations (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'RESERVATION', city_id, MAX(record_number) FROM stay_reservations GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE offers ADD COLUMN record_number bigint;
UPDATE offers t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY created_at, id) AS rn FROM offers) n
WHERE t.id = n.id;
ALTER TABLE offers ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX offers_record_number_key ON offers (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'POST', city_id, MAX(record_number) FROM offers GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE stay_properties ADD COLUMN record_number bigint;
UPDATE stay_properties t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY "createdAt", id) AS rn FROM stay_properties) n
WHERE t.id = n.id;
ALTER TABLE stay_properties ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX stay_properties_record_number_key ON stay_properties (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'PROPERTY', city_id, MAX(record_number) FROM stay_properties GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE stay_commission_batches ADD COLUMN record_number bigint;
UPDATE stay_commission_batches t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY "createdAt", id) AS rn FROM stay_commission_batches) n
WHERE t.id = n.id;
ALTER TABLE stay_commission_batches ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX stay_commission_batches_record_number_key ON stay_commission_batches (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'SETTLEMENT', city_id, MAX(record_number) FROM stay_commission_batches GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE stay_cases ADD COLUMN record_number bigint;
UPDATE stay_cases t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY "createdAt", id) AS rn FROM stay_cases) n
WHERE t.id = n.id;
ALTER TABLE stay_cases ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX stay_cases_record_number_key ON stay_cases (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'CASE', city_id, MAX(record_number) FROM stay_cases GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE messaging_document ADD COLUMN record_number bigint;
UPDATE messaging_document t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY created_at, id) AS rn FROM messaging_document) n
WHERE t.id = n.id;
ALTER TABLE messaging_document ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX messaging_document_record_number_key ON messaging_document (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'DOCUMENT', city_id, MAX(record_number) FROM messaging_document GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE plan_payments ADD COLUMN record_number bigint;
UPDATE plan_payments t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY created_at, id) AS rn FROM plan_payments) n
WHERE t.id = n.id;
ALTER TABLE plan_payments ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX plan_payments_record_number_key ON plan_payments (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'PLAN_PAYMENT', city_id, MAX(record_number) FROM plan_payments GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE agent_credit_purchases ADD COLUMN record_number bigint;
UPDATE agent_credit_purchases t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY created_at, id) AS rn FROM agent_credit_purchases) n
WHERE t.id = n.id;
ALTER TABLE agent_credit_purchases ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX agent_credit_purchases_record_number_key ON agent_credit_purchases (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'CREDIT_PURCHASE', city_id, MAX(record_number) FROM agent_credit_purchases GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE owners ADD COLUMN record_number bigint;
UPDATE owners t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY created_at, id) AS rn FROM owners) n
WHERE t.id = n.id;
ALTER TABLE owners ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX owners_record_number_key ON owners (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'OWNER', city_id, MAX(record_number) FROM owners GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE owner_applications ADD COLUMN record_number bigint;
UPDATE owner_applications t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY created_at, id) AS rn FROM owner_applications) n
WHERE t.id = n.id;
ALTER TABLE owner_applications ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX owner_applications_record_number_key ON owner_applications (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'APPLICATION', city_id, MAX(record_number) FROM owner_applications GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE offer_revisions ADD COLUMN record_number bigint;
UPDATE offer_revisions t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY created_at, id) AS rn FROM offer_revisions) n
WHERE t.id = n.id;
ALTER TABLE offer_revisions ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX offer_revisions_record_number_key ON offer_revisions (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'POST_REVISION', city_id, MAX(record_number) FROM offer_revisions GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE stay_claim_statements ADD COLUMN city_id text CHECK (city_id IN ('GOMA', 'KIN'));
UPDATE stay_claim_statements s SET city_id = c.city_id FROM stay_cases c WHERE c.id = s."caseId";
ALTER TABLE stay_claim_statements ALTER COLUMN city_id SET NOT NULL;
ALTER TABLE stay_claim_statements ADD COLUMN record_number bigint;
UPDATE stay_claim_statements t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY "createdAt", id) AS rn FROM stay_claim_statements) n
WHERE t.id = n.id;
ALTER TABLE stay_claim_statements ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX stay_claim_statements_record_number_key ON stay_claim_statements (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'CLAIM_STATEMENT', city_id, MAX(record_number) FROM stay_claim_statements GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE stay_amendments ADD COLUMN record_number bigint;
UPDATE stay_amendments t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY "createdAt", id) AS rn FROM stay_amendments) n
WHERE t.id = n.id;
ALTER TABLE stay_amendments ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX stay_amendments_record_number_key ON stay_amendments (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'AMENDMENT', city_id, MAX(record_number) FROM stay_amendments GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE agent_credit_ledger ADD COLUMN record_number bigint;
ALTER TABLE stay_credit_entries ADD COLUMN record_number bigint;
WITH ledger AS (
    SELECT 'agent' AS source, id, city_id, created_at AS happened_at FROM agent_credit_ledger
    UNION ALL
    SELECT 'stay', id, city_id, "createdAt" FROM stay_credit_entries
), numbered AS (
    SELECT source, id, row_number() OVER (PARTITION BY city_id ORDER BY happened_at, source, id) AS rn FROM ledger
)
UPDATE agent_credit_ledger t SET record_number = n.rn FROM numbered n WHERE n.source = 'agent' AND t.id = n.id;
ALTER TABLE agent_credit_ledger ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX agent_credit_ledger_record_number_key ON agent_credit_ledger (city_id, record_number);

WITH ledger AS (
    SELECT 'agent' AS source, id, city_id, created_at AS happened_at FROM agent_credit_ledger
    UNION ALL
    SELECT 'stay', id, city_id, "createdAt" FROM stay_credit_entries
), numbered AS (
    SELECT source, id, row_number() OVER (PARTITION BY city_id ORDER BY happened_at, source, id) AS rn FROM ledger
)
UPDATE stay_credit_entries t SET record_number = n.rn FROM numbered n WHERE n.source = 'stay' AND t.id = n.id;
ALTER TABLE stay_credit_entries ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX stay_credit_entries_record_number_key ON stay_credit_entries (city_id, record_number);

INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'LEDGER_ENTRY', city_id, MAX(record_number) FROM (
    SELECT city_id, record_number FROM agent_credit_ledger
    UNION ALL
    SELECT city_id, record_number FROM stay_credit_entries
) all_entries GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;

ALTER TABLE stay_operations_tasks ADD COLUMN record_number bigint;
UPDATE stay_operations_tasks t SET record_number = n.rn
FROM (SELECT id, row_number() OVER (PARTITION BY city_id ORDER BY "createdAt", id) AS rn FROM stay_operations_tasks) n
WHERE t.id = n.id;
ALTER TABLE stay_operations_tasks ALTER COLUMN record_number SET NOT NULL;
CREATE UNIQUE INDEX stay_operations_tasks_record_number_key ON stay_operations_tasks (city_id, record_number);
INSERT INTO kernel_number_counters (scope, city_id, last_value)
SELECT 'OPERATIONS_TASK', city_id, MAX(record_number) FROM stay_operations_tasks GROUP BY city_id
ON CONFLICT (scope, city_id) DO UPDATE SET last_value = EXCLUDED.last_value;
