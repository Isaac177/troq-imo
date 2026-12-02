ALTER TABLE stay_properties RENAME TO assets;

DO $$
DECLARE
    item record;
    renamed text;
BEGIN
    FOR item IN
        SELECT c.relname AS table_name, k.conname AS object_name
        FROM pg_constraint k
        JOIN pg_class c ON c.oid = k.conrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = current_schema()
        WHERE c.relname = 'assets' AND k.conname LIKE 'stay\_properties%'
        ORDER BY k.conname
    LOOP
        renamed := regexp_replace(item.object_name, '^stay_properties', 'assets');
        EXECUTE format('ALTER TABLE %I RENAME CONSTRAINT %I TO %I', item.table_name, item.object_name, renamed);
    END LOOP;

    FOR item IN
        SELECT i.indexname AS object_name
        FROM pg_indexes i
        WHERE i.schemaname = current_schema() AND i.tablename = 'assets' AND i.indexname LIKE 'stay\_properties%'
        ORDER BY i.indexname
    LOOP
        renamed := regexp_replace(item.object_name, '^stay_properties', 'assets');
        EXECUTE format('ALTER INDEX %I RENAME TO %I', item.object_name, renamed);
    END LOOP;

    FOR item IN
        SELECT t.tgname AS object_name
        FROM pg_trigger t
        JOIN pg_class c ON c.oid = t.tgrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = current_schema()
        WHERE c.relname = 'assets' AND NOT t.tgisinternal AND t.tgname LIKE 'stay\_properties%'
        ORDER BY t.tgname
    LOOP
        renamed := regexp_replace(item.object_name, '^stay_properties', 'assets');
        EXECUTE format('ALTER TRIGGER %I ON assets RENAME TO %I', item.object_name, renamed);
    END LOOP;

    FOR item IN
        SELECT p.oid AS function_oid
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace AND n.nspname = current_schema()
        WHERE p.prokind = 'f' AND p.prosrc ~ '\mstay_properties\M'
        ORDER BY p.oid
    LOOP
        EXECUTE regexp_replace(pg_get_functiondef(item.function_oid), '\mstay_properties\M', 'assets', 'g');
    END LOOP;
END
$$;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace AND n.nspname = current_schema()
        WHERE p.prosrc ~ '\mstay_properties\M'
    ) THEN
        RAISE EXCEPTION 'a function still references stay_properties';
    END IF;
END
$$;
