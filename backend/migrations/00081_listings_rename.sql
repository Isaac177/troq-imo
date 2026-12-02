ALTER TABLE offers RENAME TO listings;
ALTER TABLE offer_media RENAME TO listing_media;
ALTER TABLE offer_threads RENAME TO listing_threads;
ALTER TABLE offer_messages RENAME TO listing_messages;
ALTER TABLE offer_contact_reveals RENAME TO listing_contact_reveals;
ALTER TABLE offer_reports RENAME TO listing_reports;
ALTER TABLE offer_revisions RENAME TO listing_revisions;
ALTER TABLE offer_revision_media RENAME TO listing_revision_media;
ALTER TABLE offer_engagement RENAME TO listing_engagement;

ALTER TABLE listing_media RENAME COLUMN offer_id TO listing_id;
ALTER TABLE listing_threads RENAME COLUMN offer_id TO listing_id;
ALTER TABLE listing_contact_reveals RENAME COLUMN offer_id TO listing_id;
ALTER TABLE listing_reports RENAME COLUMN offer_id TO listing_id;
ALTER TABLE listing_revisions RENAME COLUMN offer_id TO listing_id;
ALTER TABLE listing_engagement RENAME COLUMN offer_id TO listing_id;
ALTER TABLE offer_search RENAME COLUMN offer_id TO listing_id;
ALTER TABLE device_favorites RENAME COLUMN offer_id TO listing_id;
ALTER TABLE device_views RENAME COLUMN offer_id TO listing_id;
ALTER TABLE agent_tasks RENAME COLUMN offer_id TO listing_id;

CREATE FUNCTION pg_temp.listing_object_name(old_name text) RETURNS text
LANGUAGE sql IMMUTABLE
AS $$
    SELECT regexp_replace(
        replace(
            CASE
                WHEN old_name ~ '^offers(_|$)' THEN regexp_replace(old_name, '^offers', 'listings')
                WHEN old_name ~ '^offer_(media|threads|messages|contact_reveals|reports|revisions|revision_media|engagement)(_|$)' THEN regexp_replace(old_name, '^offer_', 'listing_')
                ELSE old_name
            END,
            'offer_id', 'listing_id'
        ),
        '_offer_(?!kind)', '_listing_', 'g'
    )
$$;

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
        WHERE c.relname IN (
            'listings', 'listing_media', 'listing_threads', 'listing_messages', 'listing_contact_reveals',
            'listing_reports', 'listing_revisions', 'listing_revision_media', 'listing_engagement',
            'offer_search', 'device_favorites', 'device_views', 'agent_tasks'
        )
        ORDER BY c.relname, k.conname
    LOOP
        renamed := pg_temp.listing_object_name(item.object_name);
        IF renamed <> item.object_name THEN
            EXECUTE format('ALTER TABLE %I RENAME CONSTRAINT %I TO %I', item.table_name, item.object_name, renamed);
        END IF;
    END LOOP;

    FOR item IN
        SELECT tablename AS table_name, indexname AS object_name
        FROM pg_indexes
        WHERE schemaname = current_schema()
          AND tablename IN (
            'listings', 'listing_media', 'listing_threads', 'listing_messages', 'listing_contact_reveals',
            'listing_reports', 'listing_revisions', 'listing_revision_media', 'listing_engagement',
            'offer_search', 'device_favorites', 'device_views', 'agent_tasks'
          )
        ORDER BY tablename, indexname
    LOOP
        renamed := pg_temp.listing_object_name(item.object_name);
        IF renamed <> item.object_name THEN
            EXECUTE format('ALTER INDEX %I RENAME TO %I', item.object_name, renamed);
        END IF;
    END LOOP;
END
$$;

ALTER TRIGGER offers_record_number ON listings RENAME TO listings_record_number;
ALTER TRIGGER offer_revisions_record_number ON listing_revisions RENAME TO listing_revisions_record_number;
ALTER TRIGGER offers_search_refresh ON listings RENAME TO listings_search_refresh;
ALTER TRIGGER offer_threads_chat_mirror ON listing_threads RENAME TO listing_threads_chat_mirror;
ALTER TRIGGER offer_messages_chat_mirror ON listing_messages RENAME TO listing_messages_chat_mirror;

ALTER FUNCTION chat_mirror_offer_thread() RENAME TO chat_mirror_listing_thread;
ALTER FUNCTION chat_mirror_offer_message() RENAME TO chat_mirror_listing_message;

CREATE OR REPLACE FUNCTION chat_mirror_listing_thread() RETURNS trigger AS $$
BEGIN
    INSERT INTO chat_conversations (id, city_id, kind, subject_type, subject_id, owner_id, user_id, created_by, created_at, last_message_at)
    VALUES ('chat-' || NEW.id, NEW.city_id, 'POST', 'OFFER', NEW.listing_id, NEW.owner_id, NEW.buyer_user_id, NEW.buyer_user_id, NEW.created_at, NEW.last_message_at)
    ON CONFLICT DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION chat_mirror_listing_message() RETURNS trigger AS $$
DECLARE conv text;
BEGIN
    SELECT c.id INTO conv FROM chat_conversations c JOIN listing_threads t ON t.id = NEW.thread_id
    WHERE c.kind = 'POST' AND c.subject_id = t.listing_id AND c.user_id = t.buyer_user_id;
    IF conv IS NULL OR NOT EXISTS (SELECT 1 FROM identity_users s WHERE s.id = NEW.sender_user_id) THEN
        RETURN NEW;
    END IF;
    INSERT INTO chat_messages (id, conversation_id, sender_user_id, sender_side, body, kind, created_at)
    VALUES ('cmsg-' || NEW.id, conv, NEW.sender_user_id, CASE NEW.sender_role WHEN 'BUYER' THEN 'USER' ELSE 'OWNER' END, NEW.body, 'TEXT', NEW.created_at)
    ON CONFLICT DO NOTHING;
    UPDATE chat_conversations SET last_message_at = GREATEST(last_message_at, NEW.created_at) WHERE id = conv;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION refresh_offer_search(target text) RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO offer_search (listing_id, vec, terms)
    SELECT
        o.id,
        setweight(to_tsvector('english', immutable_unaccent(o.title_en)), 'A')
        || setweight(to_tsvector('french', immutable_unaccent(o.title_fr)), 'A')
        || setweight(to_tsvector('simple', immutable_unaccent(o.title_en || ' ' || o.title_fr)), 'A')
        || setweight(to_tsvector('simple', immutable_unaccent(
            COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, '') || ' ' || COALESCE(p."nameEn", '') || ' ' || COALESCE(p."nameFr", '')
        )), 'B')
        || setweight(to_tsvector('english', immutable_unaccent(COALESCE(pt.name_en, '') || ' ' || k.name_en)), 'B')
        || setweight(to_tsvector('french', immutable_unaccent(COALESCE(pt.name_fr, '') || ' ' || k.name_fr)), 'B')
        || setweight(to_tsvector('english', immutable_unaccent(COALESCE(am.names_en, ''))), 'C')
        || setweight(to_tsvector('french', immutable_unaccent(COALESCE(am.names_fr, ''))), 'C')
        || setweight(to_tsvector('english', immutable_unaccent(o.description_en)), 'D')
        || setweight(to_tsvector('french', immutable_unaccent(o.description_fr)), 'D'),
        lower(immutable_unaccent(concat_ws(' ',
            o.title_en, o.title_fr,
            COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, ''),
            p."nameEn", p."nameFr", pt.name_en, pt.name_fr
        )))
    FROM listings o
    LEFT JOIN stay_properties p ON p.id = o.property_id
    LEFT JOIN property_types pt ON pt.code = COALESCE(o.property_type, p.property_type)
    JOIN offer_kinds k ON k.code = o.offer_kind
    LEFT JOIN LATERAL (
        SELECT string_agg(a."nameEn", ' ') AS names_en, string_agg(a."nameFr", ' ') AS names_fr
        FROM property_amenities a
        WHERE a.code IN (
            SELECT jsonb_array_elements_text(CASE WHEN o.property_id IS NULL THEN o.amenities ELSE p.amenities END)
        )
    ) am ON true
    WHERE o.id = target
    ON CONFLICT (listing_id) DO UPDATE SET vec = EXCLUDED.vec, terms = EXCLUDED.terms;
END
$$;

CREATE OR REPLACE FUNCTION offer_search_after_property() RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    linked text;
BEGIN
    FOR linked IN SELECT id FROM listings WHERE property_id = NEW.id LOOP
        PERFORM refresh_offer_search(linked);
    END LOOP;
    RETURN NEW;
END
$$;
