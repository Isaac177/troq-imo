CREATE OR REPLACE FUNCTION listing_search_after_category() RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    target_id text;
    target_path text;
BEGIN
    IF TG_TABLE_NAME = 'categories' THEN
        target_id := NEW.id;
    ELSE
        target_id := NEW.category_id;
    END IF;
    SELECT path INTO target_path FROM categories WHERE id = target_id;
    IF target_path IS NOT NULL THEN
        PERFORM listing_search_rebuild(target_path);
    END IF;
    RETURN NULL;
END
$$;
