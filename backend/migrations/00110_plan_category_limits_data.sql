ALTER TABLE plan_category_limits ALTER COLUMN active_limit DROP NOT NULL;

ALTER TABLE plan_category_limits
    ADD CONSTRAINT plan_category_limits_weight_max_check CHECK (weight <= 100),
    ADD CONSTRAINT plan_category_limits_limit_max_check CHECK (active_limit IS NULL OR active_limit <= 10000),
    ADD CONSTRAINT plan_category_limits_category_required_check CHECK (category_id IS NOT NULL);

INSERT INTO plan_category_limits (id, plan_id, category_id, active_limit, weight)
SELECT 'plcl-free-' || c.slug, 'plan-free', c.id, v.active_limit, v.weight
FROM (VALUES
    ('cat-vehicles', 1, 1.00),
    ('cat-jobs', 1, 1.00),
    ('cat-electronics', 1, 1.00),
    ('cat-animals', 1, 1.00),
    ('cat-parts', 2, 0.50),
    ('cat-home-garden', 2, 0.50),
    ('cat-fashion', 2, 0.50),
    ('cat-kids', 2, 0.50),
    ('cat-hobbies', 2, 0.50),
    ('cat-agriculture', 2, 0.50)
) AS v (category_id, active_limit, weight)
JOIN categories c ON c.id = v.category_id
WHERE EXISTS (SELECT 1 FROM plans WHERE id = 'plan-free')
ON CONFLICT DO NOTHING;
