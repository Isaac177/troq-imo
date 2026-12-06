UPDATE listings SET price_usd = v.usd, price_max_usd = v.max_usd, price_cdf = NULL, price_max_cdf = NULL
FROM (VALUES
    ('seed-lst-goma-phones-1', 19000, NULL),
    ('seed-lst-goma-phones-2', 65000, NULL),
    ('seed-lst-goma-laptops-2', 110000, NULL),
    ('seed-lst-goma-tv-1', 40000, NULL),
    ('seed-lst-goma-solar-2', 140000, NULL),
    ('seed-lst-goma-vacancies-1', 35000, 52000),
    ('seed-lst-goma-services-3', 25000, 60000)
) AS v(id, usd, max_usd)
WHERE listings.id = v.id AND listings.price_usd IS NULL AND listings.price_cdf IS NOT NULL;
