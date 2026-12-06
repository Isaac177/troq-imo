CREATE TABLE currency_rates (
    id text PRIMARY KEY,
    currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$' AND currency <> 'CDF'),
    cdf_per_unit numeric(18, 4) NOT NULL CHECK (cdf_per_unit > 0),
    effective_from timestamptz NOT NULL DEFAULT now(),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ARCHIVED')),
    note text,
    created_by text NOT NULL,
    version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX currency_rates_current_idx ON currency_rates (currency, effective_from DESC) WHERE status = 'ACTIVE';

ALTER TABLE plan_payments
    ADD COLUMN currency text NOT NULL DEFAULT 'CDF',
    ADD COLUMN charged_amount bigint,
    ADD COLUMN rate_scaled bigint;
UPDATE plan_payments SET charged_amount = amount_cdf;
CREATE FUNCTION plan_payments_fill_charged() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.charged_amount IS NULL THEN
        NEW.charged_amount := NEW.amount_cdf;
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER plan_payments_fill_charged BEFORE INSERT ON plan_payments FOR EACH ROW EXECUTE FUNCTION plan_payments_fill_charged();
ALTER TABLE plan_payments ALTER COLUMN charged_amount SET NOT NULL;

ALTER TABLE agent_credit_purchases
    ADD COLUMN currency text NOT NULL DEFAULT 'CDF',
    ADD COLUMN charged_amount bigint,
    ADD COLUMN rate_scaled bigint;
UPDATE agent_credit_purchases SET charged_amount = amount_cdf;
CREATE FUNCTION agent_credit_purchases_fill_charged() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.charged_amount IS NULL THEN
        NEW.charged_amount := NEW.amount_cdf;
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER agent_credit_purchases_fill_charged BEFORE INSERT ON agent_credit_purchases FOR EACH ROW EXECUTE FUNCTION agent_credit_purchases_fill_charged();
ALTER TABLE agent_credit_purchases ALTER COLUMN charged_amount SET NOT NULL;

ALTER TABLE stay_credit_topups
    ADD COLUMN currency text NOT NULL DEFAULT 'CDF',
    ADD COLUMN charged_amount bigint,
    ADD COLUMN rate_scaled bigint;
UPDATE stay_credit_topups SET charged_amount = amount::bigint;
CREATE FUNCTION stay_credit_topups_fill_charged() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.charged_amount IS NULL THEN
        NEW.charged_amount := NEW.amount::bigint;
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER stay_credit_topups_fill_charged BEFORE INSERT ON stay_credit_topups FOR EACH ROW EXECUTE FUNCTION stay_credit_topups_fill_charged();
ALTER TABLE stay_credit_topups ALTER COLUMN charged_amount SET NOT NULL;
