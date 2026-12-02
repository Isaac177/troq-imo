DO $$
DECLARE
    item record;
BEGIN
    FOR item IN
        SELECT c.conrelid::regclass AS table_name, c.conname AS constraint_name, c.conrelid AS table_oid
        FROM pg_constraint c
        JOIN pg_namespace n ON n.oid = c.connamespace
        WHERE c.contype = 'c'
          AND n.nspname = current_schema()
          AND c.conrelid <> 'cities'::regclass
          AND EXISTS (
              SELECT 1 FROM pg_attribute a
              WHERE a.attrelid = c.conrelid AND a.attname = 'city_id' AND a.attnum = ANY (c.conkey)
          )
          AND pg_get_constraintdef(c.oid) LIKE '%''GOMA''%'
          AND pg_get_constraintdef(c.oid) LIKE '%''KIN''%'
    LOOP
        EXECUTE format('ALTER TABLE %s DROP CONSTRAINT IF EXISTS %I', item.table_name, item.constraint_name);
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint f
            WHERE f.conrelid = item.table_oid AND f.contype = 'f' AND f.confrelid = 'cities'::regclass
        ) THEN
            EXECUTE format(
                'ALTER TABLE %s ADD CONSTRAINT %I FOREIGN KEY (city_id) REFERENCES cities (code)',
                item.table_name,
                left(replace(item.table_name::text, '"', '') || '_city_id_fkey', 63)
            );
        END IF;
    END LOOP;
END
$$;
