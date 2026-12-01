CREATE FUNCTION assign_record_number() RETURNS trigger AS $$
BEGIN
    IF NEW.record_number IS NULL THEN
        INSERT INTO kernel_number_counters (scope, city_id, last_value)
        VALUES (TG_ARGV[0], NEW.city_id, 1)
        ON CONFLICT (scope, city_id) DO UPDATE SET last_value = kernel_number_counters.last_value + 1
        RETURNING last_value INTO NEW.record_number;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE FUNCTION assign_claim_statement_city() RETURNS trigger AS $$
BEGIN
    IF NEW.city_id IS NULL THEN
        SELECT city_id INTO NEW.city_id FROM stay_cases WHERE id = NEW."caseId";
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER stay_claim_statements_city BEFORE INSERT ON stay_claim_statements
    FOR EACH ROW EXECUTE FUNCTION assign_claim_statement_city();

CREATE TRIGGER stay_reservations_record_number BEFORE INSERT ON stay_reservations
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('RESERVATION');

CREATE TRIGGER offers_record_number BEFORE INSERT ON offers
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('POST');

CREATE TRIGGER stay_properties_record_number BEFORE INSERT ON stay_properties
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('PROPERTY');

CREATE TRIGGER stay_commission_batches_record_number BEFORE INSERT ON stay_commission_batches
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('SETTLEMENT');

CREATE TRIGGER stay_cases_record_number BEFORE INSERT ON stay_cases
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('CASE');

CREATE TRIGGER messaging_document_record_number BEFORE INSERT ON messaging_document
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('DOCUMENT');

CREATE TRIGGER plan_payments_record_number BEFORE INSERT ON plan_payments
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('PLAN_PAYMENT');

CREATE TRIGGER agent_credit_purchases_record_number BEFORE INSERT ON agent_credit_purchases
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('CREDIT_PURCHASE');

CREATE TRIGGER owners_record_number BEFORE INSERT ON owners
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('OWNER');

CREATE TRIGGER owner_applications_record_number BEFORE INSERT ON owner_applications
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('APPLICATION');

CREATE TRIGGER offer_revisions_record_number BEFORE INSERT ON offer_revisions
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('POST_REVISION');

CREATE TRIGGER stay_claim_statements_record_number BEFORE INSERT ON stay_claim_statements
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('CLAIM_STATEMENT');

CREATE TRIGGER stay_amendments_record_number BEFORE INSERT ON stay_amendments
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('AMENDMENT');

CREATE TRIGGER agent_credit_ledger_record_number BEFORE INSERT ON agent_credit_ledger
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('LEDGER_ENTRY');

CREATE TRIGGER stay_credit_entries_record_number BEFORE INSERT ON stay_credit_entries
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('LEDGER_ENTRY');

CREATE TRIGGER stay_operations_tasks_record_number BEFORE INSERT ON stay_operations_tasks
    FOR EACH ROW EXECUTE FUNCTION assign_record_number('OPERATIONS_TASK');
