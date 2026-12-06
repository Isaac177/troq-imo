DO $$
DECLARE
    definition text;
    fixed text;
BEGIN
    definition := pg_get_functiondef('refresh_listing_search(text)'::regprocedure);
    fixed := replace(definition, 'COALESCE(LEAST(1, sum(CASE promotion_type', 'COALESCE(LEAST(1, COALESCE(sum(CASE promotion_type');
    fixed := replace(fixed, E'    END)), 0) INTO promotion', E'    END), 0)), 0) INTO promotion');
    IF fixed = definition OR fixed !~ 'COALESCE\(sum\(CASE promotion_type' THEN
        RAISE EXCEPTION 'refresh_listing_search promotion score expression not found';
    END IF;
    EXECUTE fixed;
END
$$;

SELECT listing_search_sweep();
