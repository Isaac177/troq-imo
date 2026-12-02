DROP TRIGGER IF EXISTS listings_search_refresh ON listings;
DROP TRIGGER IF EXISTS assets_search_refresh ON assets;

DROP FUNCTION IF EXISTS offer_search_after_offer();
DROP FUNCTION IF EXISTS offer_search_after_property();
DROP FUNCTION IF EXISTS refresh_offer_search(text);
DROP FUNCTION IF EXISTS offer_search_score(tsvector, text, tsquery, text[], timestamptz);
DROP FUNCTION IF EXISTS offer_search_query(text[]);
DROP FUNCTION IF EXISTS offer_search_token(text);

DROP TABLE IF EXISTS offer_search;
