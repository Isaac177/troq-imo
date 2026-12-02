BEGIN;

CREATE TEMP TABLE post_inherit_plan ON COMMIT DROP AS
SELECT o.id,
       (o.area_sqm IS NOT NULL AND o.area_sqm = p.area_sqm) AS clear_area,
       (o.plot_area_sqm IS NOT NULL AND o.plot_area_sqm = p.plot_area_sqm) AS clear_plot_area,
       (o.bedrooms IS NOT NULL AND o.bedrooms = p.bedrooms) AS clear_bedrooms,
       (o.bathrooms IS NOT NULL AND o.bathrooms = p.bathrooms) AS clear_bathrooms,
       (o.rooms IS NOT NULL AND o.rooms = p.rooms) AS clear_rooms,
       (o.document_type IS NOT NULL AND o.document_type = p.document_type) AS clear_document_type
FROM listings o
JOIN stay_properties p ON p.id = o.property_id AND p."operatorId" = o.owner_id;

UPDATE listings o
SET area_sqm = CASE WHEN plan.clear_area THEN NULL ELSE o.area_sqm END,
    plot_area_sqm = CASE WHEN plan.clear_plot_area THEN NULL ELSE o.plot_area_sqm END,
    bedrooms = CASE WHEN plan.clear_bedrooms THEN NULL ELSE o.bedrooms END,
    bathrooms = CASE WHEN plan.clear_bathrooms THEN NULL ELSE o.bathrooms END,
    rooms = CASE WHEN plan.clear_rooms THEN NULL ELSE o.rooms END,
    document_type = CASE WHEN plan.clear_document_type THEN NULL ELSE o.document_type END
FROM post_inherit_plan plan
WHERE plan.id = o.id
  AND (plan.clear_area OR plan.clear_plot_area OR plan.clear_bedrooms
       OR plan.clear_bathrooms OR plan.clear_rooms OR plan.clear_document_type);

SELECT COUNT(*) FILTER (WHERE clear_area OR clear_plot_area OR clear_bedrooms
                           OR clear_bathrooms OR clear_rooms OR clear_document_type) AS posts_changed,
       COUNT(*) FILTER (WHERE NOT (clear_area OR clear_plot_area OR clear_bedrooms
                           OR clear_bathrooms OR clear_rooms OR clear_document_type)) AS posts_unchanged
FROM post_inherit_plan;

COMMIT;
