# S3c listing seeds

Seed data for the generic listing model, split by category family under `backend/seeds/listings/` and loaded from `backend/seeds/00-order.txt` after `analytics/01-offer-engagement.sql` and before `announcements/99-backfill-legacy.sql`. Every row has `offer_kind` NULL, so the legacy backfill and `listing_parity_report()` ignore it. Ids follow `seed-lst-<city>-<family>-<n>`.

## Files

| File | Content |
|---|---|
| 01-owners.sql | new seed users, owners, members and plan subscriptions |
| 02-real-estate.sql | apartments, houses, land, rooms and studios, offices |
| 03-stays.sql | stay houses, apartments, guest houses, hotels (property-linked) |
| 04-vehicles.sql | cars, motorcycles, trucks, vehicle rental |
| 05-parts.sql | parts and tyres |
| 06-electronics.sql | phones, laptops, TV and video, solar |
| 07-home-garden.sql | furniture, appliances, generators, building materials |
| 08-fashion.sql | clothing, shoes, fabrics, bags |
| 09-jobs.sql | vacancies, resumes, gigs |
| 10-services.sql | nine service categories |
| 11-translations.sql | listing_translations rows |
| 12-attribute-index.sql | listing_attribute_index rows from listing_attribute_index_entries |
| 13 to 16 media files | listing_media rows reusing manifest storage keys |
| 17-revisions.sql | pending, rejected and approved live revisions with translations |
| 18-threads-reports.sql | threads, messages, contact reveals and reports |

## Listings per category and city

| Category | GOMA | KIN | Listing types | Price models | Photos |
|---|---|---|---|---|---|
| cat-real-estate-apartments | 3 | 3 | RENT_LONG, SELL | FIXED, NEGOTIABLE | 24 |
| cat-real-estate-houses | 5 | 5 | RENT_LONG, SELL | FIXED, NEGOTIABLE | 40 |
| cat-real-estate-land | 3 | 3 | SELL | FIXED, NEGOTIABLE, ON_REQUEST | 11 |
| cat-real-estate-rooms-studios | 2 | 2 | RENT_LONG | FIXED | 9 |
| cat-real-estate-offices | 2 | 2 | RENT_LONG | NEGOTIABLE, ON_REQUEST | 12 |
| cat-travel-stays-stay-houses | 3 | 2 | RENT_SHORT | FIXED | 21 |
| cat-travel-stays-stay-apartments | 2 | 3 | RENT_SHORT | FIXED | 25 |
| cat-travel-stays-stay-guest-houses | 2 | 2 | RENT_SHORT | FIXED | 20 |
| cat-travel-stays-stay-hotels | 1 | 1 | RENT_SHORT | FIXED | 10 |
| cat-vehicles-cars-cars-used | 8 | 6 | SELL, WANTED | FIXED, NEGOTIABLE | 13 |
| cat-vehicles-cars-cars-new | 1 | 1 | SELL | FROM | 2 |
| cat-vehicles-cars-cars-hire | 1 | 1 | HIRE | FROM | 2 |
| cat-vehicles-motorcycles | 2 | 2 | SELL | FIXED, NEGOTIABLE | 4 |
| cat-vehicles-trucks | 2 | 2 | SELL | FIXED, NEGOTIABLE | 4 |
| cat-vehicles-vehicle-rental | 1 | 2 | HIRE | FIXED, FROM | 3 |
| cat-parts-car-parts-filters | 2 | 1 | SELL, WANTED | FIXED, NEGOTIABLE | 3 |
| cat-parts-car-parts-suspension-brakes | 1 | 2 | SELL | FIXED, NEGOTIABLE | 3 |
| cat-parts-tyres-wheels | 2 | 2 | SELL | FIXED, NEGOTIABLE | 3 |
| cat-parts-moto-parts | 1 | 1 | SELL | FIXED | 2 |
| cat-parts-car-electronics | 1 | 1 | SELL | FIXED, NEGOTIABLE | 2 |
| cat-parts-oils-fluids | 1 | 1 | SELL, WANTED | FIXED | 2 |
| cat-electronics-phones-smartphones | 4 | 4 | SELL | FIXED, NEGOTIABLE | 8 |
| cat-electronics-laptops | 3 | 3 | SELL, WANTED | FIXED, NEGOTIABLE | 5 |
| cat-electronics-tv-video | 2 | 2 | SELL | FIXED, NEGOTIABLE | 4 |
| cat-electronics-solar-power | 3 | 3 | SELL | FIXED, NEGOTIABLE | 6 |
| cat-home-garden-furniture-sofas-chairs | 2 | 2 | GIVE_AWAY, SELL | FIXED, FREE, NEGOTIABLE | 7 |
| cat-home-garden-furniture-beds-mattresses | 1 | 1 | SELL | FIXED | 4 |
| cat-home-garden-furniture-tables | 1 | 1 | SELL | NEGOTIABLE | 4 |
| cat-home-garden-appliances-fridges-freezers | 2 | 2 | GIVE_AWAY, SELL, WANTED | FIXED, FREE, NEGOTIABLE | 4 |
| cat-home-garden-appliances-washing-machines | 1 | 2 | SELL, WANTED | NEGOTIABLE | 3 |
| cat-home-garden-generators | 2 | 1 | SELL | NEGOTIABLE | 3 |
| cat-home-garden-building-materials | 2 | 1 | SELL | FIXED | 2 |
| cat-fashion-womens-clothing | 2 | 2 | SELL, WANTED | FIXED, NEGOTIABLE | 4 |
| cat-fashion-mens-clothing | 2 | 2 | SELL | FIXED, NEGOTIABLE | 3 |
| cat-fashion-shoes | 2 | 2 | SELL | FIXED, NEGOTIABLE | 4 |
| cat-fashion-fabrics | 1 | 1 | SELL | FIXED | 0 |
| cat-fashion-bags-accessories | 1 | 1 | SELL | NEGOTIABLE | 2 |
| cat-jobs-vacancies | 6 | 6 | VACANCY | RANGE | 0 |
| cat-jobs-resumes | 3 | 3 | RESUME | ON_REQUEST, RANGE | 0 |
| cat-jobs-gigs | 1 | 1 | VACANCY | RANGE | 0 |
| cat-services-repair-building | 3 | 2 | OFFER_SERVICE, WANTED | FIXED, FROM | 10 |
| cat-services-cleaning | 1 | 1 | OFFER_SERVICE | FROM, RANGE | 4 |
| cat-services-tutoring | 1 | 1 | OFFER_SERVICE | FIXED | 0 |
| cat-services-photo-video | 1 | 1 | OFFER_SERVICE | FROM | 1 |
| cat-services-electronics-repair | 1 | 1 | OFFER_SERVICE | ON_REQUEST | 1 |
| cat-services-it-design | 1 | 1 | OFFER_SERVICE | FROM, ON_REQUEST | 0 |
| cat-services-transport-moving | 1 | 1 | OFFER_SERVICE | FIXED, RANGE | 0 |
| cat-services-beauty-services | 1 | 1 | OFFER_SERVICE | FROM | 0 |
| cat-services-events-catering | 1 | 1 | OFFER_SERVICE | FROM | 0 |

Total: 193 listings (GOMA 98, KIN 95). Each of the nine root categories has at least 8 listings in each city. Individual leaf categories have between 1 and 8, because the 49 seeded leaves share the 8 per root minimum.

## Status coverage

| Status | GOMA | KIN |
|---|---|---|
| DRAFT | 4 | 7 |
| PENDING | 9 | 3 |
| LIVE | 65 | 63 |
| PAUSED | 4 | 6 |
| EXPIRED | 7 | 3 |
| REJECTED | 6 | 3 |
| CHANGES_REQUESTED | 2 | 5 |
| REMOVED | 1 | 5 |

REJECTED rows carry a moderation reason code and guidance. CHANGES_REQUESTED rows carry guidance. Thirteen LIVE rows expire within seven days, EXPIRED rows expired 3 to 9 days ago, and `published_at` spans about 1 to 94 days back (the 90 day stays category and the 60 day real estate and services categories explain the long tail).

## Price models and listing types

- Price models: FIXED 89, FREE 2, FROM 16, NEGOTIABLE 57, ON_REQUEST 9, RANGE 20
- Listing types: GIVE_AWAY 2, HIRE 5, OFFER_SERVICE 19, RENT_LONG 16, RENT_SHORT 16, RESUME 6, SELL 105, VACANCY 14, WANTED 10
- Price periods: DAY 5, HOUR 2, MONTH 35, NIGHT 16, ONE_TIME 127, PER_UNIT 7, WEEK 1
- EXCHANGE is not seeded. Only the hidden hobbies category allows it, and no visible launch category does.

## Other coverage

- Source text: 191 French, 2 English sources. 186 rows have SELLER translations in both languages, 7 rows have a MACHINE second language (3 reviewed, 4 in the review queue). Total translation rows: 215.
- Sensitive attributes: vin and imei on 10 rows (vehicles and phones).
- Contact modes follow each root category rule (REVEAL, REVEAL_SIGNED_IN, IN_APP, APPLY).
- Coordinates sit inside the seeded regions of each city with a small deterministic jitter. 6 rows have no location on purpose (drafts and HIDDEN cases).
- Revisions: 6 PENDING live revisions on LIVE listings, 1 REJECTED, 1 APPROVED, each with revision translations.
- Threads and reports: 16 threads with 3 messages each and one contact reveal each, plus 6 reports (SPAM, FRAUD, WRONG_CATEGORY, OTHER; OPEN, REVIEWED, DISMISSED).
- Property-linked stays: 5 stay listings reference existing seed properties of the lake and river owners.

## Owners and plans

New owners per city: immo, motors, tech, talent, maison, host, indiv1, indiv2 and candidates c1 to c3 (GOMA) or c1 and c2 (KIN). Existing owners lake (GOMA), river and ngal (KIN) are reused and not recreated. Plans: motors business, indiv1 agency, the other businesses and indiv2 pro. Candidates have no subscription (free plan, 1 active listing). All users use the shared dev password hash (Password1@).

## Categories missing photos or below photo minimums

No photos at all (no suitable image in the manifest, or photos not applicable): cat-fashion-fabrics, cat-jobs-vacancies, cat-jobs-resumes, cat-jobs-gigs, cat-services-tutoring, cat-services-it-design, cat-services-transport-moving, cat-services-beauty-services, cat-services-events-catering.

Categories other than real estate and stays use the generic interior images of the manifest as a cover, since the manifest holds only property pictures. These covers do not show the item, so the per category photo minimum is not met for vehicles, parts, electronics, home, fashion and services. Listings with a single cover still satisfy the cover rule.

## Assumptions and risks

- Prices are stored as CDF minor units (whole CDF multiplied by 100), matching the legacy rows. MONEY attributes (for example salary) stay in whole CDF. If the platform expects minor units there too, the salary values need a x100 pass.
- Plan quota counting for new-shape listings was not confirmed. Owner lake already has pro plan 10 and now holds additional stay listings, so it can exceed its limit if stays count.
- Property-linked stays reuse properties that already have legacy offers. The one-live-per-property-and-kind index only covers rows with offer_kind, so new rows do not clash, but a later cleanup that sets offer_kind could.
- Revision rows and threads assume the listing, owner and user ids loaded by earlier seeds (buyers, seed-user-platform-admin).
- Rows were checked offline against the mounted attribute keys, option codes and constraints read from the migrations. SQL was never applied.
- Record numbers come from the BEFORE INSERT triggers. Listings and owners are inserted with WHERE NOT EXISTS so reruns do not burn counter values.

## After loading

Run `SELECT * FROM listing_parity_report();` and confirm the legacy sections stay unchanged. The new rows are not part of the parity comparison.
