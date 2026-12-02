# Mungini categories refactor

Status: approved for implementation 02/12/2026. All defaults in section 22 are decided (see section 27). Implementation is orchestrated in slices S1 to S12 and C1 to C5 (sections 26 to 29); progress is tracked in `MUNGINI_AGENT_TASKS.md`.

Read with: `MUNGINI_ARCHITECTURE.md`, `MUNGINI_MIGRATION_PLAN.md`, `MUNGINI_ANNOUNCEMENTS_PLAN.md`, `AGENTS.md`.

## 1. Why this exists

Mungini started as property announcements for Goma and Kinshasa. The product now grows into a general classifieds marketplace in the style of Avito: vehicles, real estate, travel stays, home, parts, services, electronics, jobs, business equipment, clothing and more. A house has area, rooms and amenities. A car has make, model, year, mileage and gearbox. A job has employer, salary range, contract type and schedule. These are different records with different forms, filters, rules, moderation and search.

The current listing core is real-estate-shaped (details in section 2). Adding categories on top of it would spread special cases through the database, API, search, clients and AI assistant. The refactor must happen once, before go live, while production data is small and migrations are cheap.

The refactor does not change the product principles: one backend, generated API contract, bilingual UI (English and French), all money in CDF, server-side pagination, no typed IDs, mobile first for the owner app.

## 2. Current state and what blocks expansion

Facts checked in the code on 01/12/2026.

| Area | Today | Why it blocks expansion |
|---|---|---|
| Listing table | `offers` has columns `bedrooms`, `bathrooms`, `rooms`, `area_sqm`, `plot_area_sqm`, `document_type`, `pets_policy`, `smoking_policy`, `amenities`, `neighborhood`, `address_line`, coordinates | Every new category needs new columns or special cases. A car has nowhere to store its make |
| Taxonomy | `property_types` is a flat list of 7 codes with a `fields` array restricted by a CHECK to six real-estate names | No tree, no slugs, no per-category schema. The restriction is enforced in SQL |
| Offer kinds | `offer_kinds`: `sale`, `rent_long`, `rent_nightly`. `offers_price_period_check` ties each kind to a fixed period | Jobs, services, wanted ads and negotiable or free prices do not fit |
| Price | `price_cdf bigint NOT NULL`, plus a later "price on request" flag | No salary range, per-hour price, free, exchange or negotiable states |
| Property record | `stay_properties` holds facts (furnished, water, electricity, guard, floors, year built) used by facets | Only real estate has such a record. Facets read `p.*` columns |
| Facets | `Dim` enum with 25 real-estate dimensions and SQL against `stay_properties` | Cannot express car or job filters |
| Search | `offer_search` built from title, neighbourhood, property name, type name, amenities | Indexes real-estate text only. No category path, attributes or ranking signals |
| Cities | `City` enum in `kernel/src/city.rs` and `CHECK (city_id IN ('GOMA','KIN'))` in 15 migration files (00012, 00015, 00018, 00019, 00020, 00021, 00039, 00041, 00043, 00056, 00069, 00073, 00074, 00075, 00077) | Adding a city is a code change plus a migration on every table |
| Languages of content | `title_en`, `title_fr`, `description_en`, `description_fr` columns | Every ad must be written twice. No third language |
| Naming | `stay_` table prefix, "host" and "owner" mixed, docs that describe an accommodation booking product | Stays should be one category, not the foundation |
| Photos | Private bucket with presigned URLs on every response, original upload only | No CDN caching, no thumbnails. Not specific to categories but must be fixed in the same window (section 14) |
| Plans | `plans.active_offer_limit` is one global number | No per-category limits or weights |
| Engagement | `offer_engagement` row per offer, session and event type, with cascade | Unbounded growth once categories multiply traffic |
| AI assistant | Prompt and tools are real-estate specific (bedrooms, document type, property type) | Needs per-category behaviour driven by attribute definitions |
| Permissions | Grants scoped to platform, owner or property | A moderator for one category cannot be expressed |

What is already good and stays: the owner and team model, plans and credits, chat (new), notifications and realtime, outbox and jobs, revisions for live edits, contact reveal, seller pages and follow, reports, record numbers, i18n of the UI, the module registry and schema-driven navigation in the owner and admin apps.

## 3. Design principles

1. One generic listing core. Category specific details live in data, not in columns and not in code branches.
2. The category tree decides everything category specific: attributes, price models, listing types, rules, facets, form layout, moderation policy, photo rules, expiry and AI prompts.
3. Attributes are defined once, typed and validated on the server. Clients render forms and filters from the definitions. A new category is a data change plus seeds, not a deploy of new forms.
4. Real estate becomes one subtree configured like any other. Nothing in the core may mention bedrooms.
5. Transactional verticals (nightly stays with reservations, job applications, vehicle checks) are optional modules that attach to categories. The core knows nothing about them. The module registry in the clients already supports this.
6. Cities, regions and languages are data, not enums or CHECK lists.
7. Forward-only migrations with renames, not drop and create (section 15). Backups before every schema migration on a dev database. Row-count verification after rename migrations.
8. Public URLs are an SEO surface. Category slugs are stable and translated per language only where decision D-C9 says so.
9. Stable ids and keys. Category ids and attribute keys are never reused or repurposed. Retiring is a status change.

## 4. Core concepts

| Concept | Meaning |
|---|---|
| Category | A node in a tree (root, subcategory, sub-subcategory). Listings attach to a leaf category. Carries rules and inherits attributes from ancestors |
| Listing type | The transaction: `SELL`, `RENT_LONG`, `RENT_SHORT`, `HIRE`, `OFFER_SERVICE`, `WANTED`, `EXCHANGE`, `GIVE_AWAY`, `VACANCY`, `RESUME`. A category allows a subset |
| Price model | How price is expressed: `FIXED`, `NEGOTIABLE`, `FROM`, `RANGE`, `ON_REQUEST`, `FREE`, `EXCHANGE`. Plus a period: `ONE_TIME`, `HOUR`, `DAY`, `NIGHT`, `WEEK`, `MONTH`, `YEAR`, `PER_UNIT` |
| Attribute definition | A typed field attached to a category or to a shared attribute group. Has key, label, type, unit, validation, filter and search behaviour |
| Attribute group | A reusable set of definitions (for example `condition`, `delivery`, `contact`, `vehicle_identity`) mounted on several categories |
| Option set | A named list of choices (document types, fuel types, vehicle makes). Options can be hierarchical (make then model) |
| Listing | The ad. Core columns plus validated `attributes` |
| Asset (optional) | A reusable physical record that several listings or reservations point to. Used only by real estate and stays (the current `stay_properties`) |
| Vertical module | Optional behaviour mounted on categories: reservations, applications, quotes, appointments |

## 5. Category taxonomy

Slugs are lowercase ASCII with hyphens, unique among siblings, and stable. Display names are bilingual in the translation table (section 10). Level 1 is the home page tile row (the Avito-style tiles). Level 2 is the filter chip row inside a category. Level 3 exists only where filters change (vehicles, parts, electronics).

The tree below is the launch taxonomy. Adding nodes later is data only.

### 5.1 Level 1 and level 2

1. Real estate (`real-estate`)
   - Apartments (`apartments`), Houses and villas (`houses`), Rooms and studios (`rooms-studios`), Plots and land (`land`), Commercial premises (`commercial-premises`), Offices (`offices`), Warehouses (`warehouses`), Parking and garages (`garages`), Event halls (`event-halls`)
2. Travel stays (`travel-stays`)
   - Apartments by the night (`stay-apartments`), Houses and villas by the night (`stay-houses`), Guest houses and rooms (`stay-guest-houses`), Hotels and lodges (`stay-hotels`)
3. Vehicles (`vehicles`)
   - Cars (`cars`), Motorcycles and scooters (`motorcycles`), Trucks and vans (`trucks`), Buses and minibuses (`buses`), Heavy and farm machinery (`machinery`), Boats (`boats`), Bicycles (`bicycles`), Vehicle rental (`vehicle-rental`)
4. Parts and accessories (`parts`)
   - Car parts (`car-parts`), Tyres and wheels (`tyres-wheels`), Car electronics and audio (`car-electronics`), Motorcycle parts (`moto-parts`), Truck parts (`truck-parts`), Accessories and tools (`auto-tools`), Oils and fluids (`oils-fluids`)
5. Electronics (`electronics`)
   - Phones (`phones`), Tablets (`tablets`), Laptops (`laptops`), Desktop computers (`desktops`), Computer accessories (`computer-accessories`), Televisions and video (`tv-video`), Audio (`audio`), Cameras (`cameras`), Game consoles and games (`gaming`), Solar and power (`solar-power`), Networking and telecom (`networking`), Phone accessories (`phone-accessories`)
6. Home and garden (`home-garden`)
   - Furniture (`furniture`), Appliances (`appliances`), Kitchenware (`kitchenware`), Lighting and decor (`decor`), Building materials and repair (`building-materials`), Doors and windows (`doors-windows`), Plumbing (`plumbing`), Garden and outdoor (`garden`), Generators and inverters (`generators`)
7. Fashion (`fashion`)
   - Women's clothing, Men's clothing, Children's clothing, Shoes, Bags and accessories, Watches and jewellery, Traditional and wax fabrics, Beauty and personal care (each with its own slug)
8. Jobs (`jobs`)
   - Vacancies (`vacancies`), Resumes (`resumes`), Internships and volunteering (`internships`), Day work and gigs (`gigs`)
9. Services (`services`)
   - Building and repair (`repair-building`), Cleaning (`cleaning`), Transport and moving (`transport-moving`), Beauty services (`beauty-services`), Education and tutoring (`tutoring`), Events and catering (`events-catering`), IT and design (`it-design`), Legal and accounting (`legal-accounting`), Repair of electronics (`electronics-repair`), Auto services (`auto-services`), Photo and video (`photo-video`), Domestic help (`domestic-help`), Security (`security-services`), Health and wellness (`health-wellness`)
10. Business and equipment (`business`)
    - Business for sale (`business-for-sale`), Commercial equipment (`commercial-equipment`), Restaurant and bar equipment (`horeca-equipment`), Production equipment (`production-equipment`), Raw materials (`raw-materials`), Wholesale (`wholesale`), Office equipment (`office-equipment`), Packaging and stock (`stock`)
11. Agriculture and food (`agriculture`)
    - Crops and produce (`produce`), Livestock (`livestock`), Seeds and fertiliser (`seeds-fertiliser`), Farm tools (`farm-tools`), Fish and aquaculture (`fish`), Processed food (`processed-food`)
12. Kids and baby (`kids`)
    - Toys, Strollers and car seats, Baby furniture, School supplies, Baby clothing
13. Hobbies, sport and events (`hobbies`)
    - Sports and fitness, Musical instruments, Books and magazines, Tickets and events, Collectibles, Travel and tourism offers, Camping and outdoors
14. Animals (`animals`)
    - Dogs, Cats, Birds, Fish and aquariums, Pet supplies, Other animals

The launch set can start smaller (decision D-C1): the schema and tooling must support the whole tree, but go live with the categories the team can moderate: real estate, travel stays, vehicles, parts, electronics, home and garden, fashion, jobs, services. The others are seeded as inactive and switched on per city.

### 5.2 Level 3 where filters change

| Parent | Level 3 nodes |
|---|---|
| Cars | Used cars (`cars-used`), New cars (`cars-new`), Cars for hire with driver (`cars-hire`) |
| Phones | Smartphones (`smartphones`), Feature phones (`feature-phones`), Phone parts |
| Car parts | Engine, Body, Suspension and brakes, Electrical, Interior, Filters |
| Furniture | Beds and mattresses, Sofas and chairs, Tables, Wardrobes, Office furniture |
| Appliances | Fridges and freezers, Washing machines, Air conditioners and fans, Cookers, Small appliances |
| Vacancies | Grouped by industry through an attribute, not through level 3 nodes, to avoid 40 nodes |

Rule: use a level 3 node only when the attribute set or the rules differ. Otherwise use an attribute with options. This keeps the tree shallow and the filters meaningful.

## 6. Attribute system

### 6.1 Attribute definition fields

| Field | Description |
|---|---|
| `key` | Stable machine key, lowercase snake case (`bedrooms`, `mileage_km`). Never reused |
| `label` | Bilingual text via translation table |
| `help` | Optional bilingual hint shown under the field |
| `value_type` | `TEXT`, `LONG_TEXT`, `INTEGER`, `DECIMAL`, `BOOLEAN`, `CHOICE`, `MULTI_CHOICE`, `DATE`, `YEAR`, `PHONE`, `URL`, `MONEY_CDF`, `RANGE_INTEGER`, `RANGE_MONEY_CDF` |
| `unit` | For numbers: `m2`, `km`, `cc`, `kg`, `l`, `hp`, `gb`, `inch`, `hour`, `year`. Display only, storage is the base unit |
| `option_set` | For choice types: reference to an option set |
| `depends_on` | Optional parent attribute for dependent choices (model depends on make) |
| `required` | `ALWAYS`, `ON_PUBLISH`, `NEVER`. `ON_PUBLISH` lets drafts stay incomplete |
| `min`, `max`, `step`, `max_length`, `pattern` | Validation |
| `filterable` | `NONE`, `EQUALS`, `MULTI`, `RANGE`, `BOOLEAN`. Decides the facet widget |
| `searchable` | Whether the value feeds full text search, and its weight |
| `sortable` | Whether the attribute offers a sort option |
| `show_on_card` | Order and position on the listing card (up to 3 attributes) |
| `show_on_detail` | Group and order on the detail page |
| `group` | Form and detail grouping (`basics`, `details`, `equipment`, `legal`, `contact`) |
| `ai_hint` | Instructions for the AI assistant: how to ask, how to extract, evidence rules |
| `sensitive` | Value is never shown publicly (for example VIN until verification) |
| `version` | Incremented when validation changes, with a migration note |

### 6.2 Inheritance

Definitions can be attached to any node. A listing in a leaf category receives the definitions of the leaf, all ancestors and all mounted attribute groups. A child may override label, required, min and max, but never the key or value type of an inherited attribute. Overrides are explicit rows, not implicit.

### 6.3 Value storage

Canonical storage is a validated `attributes jsonb` object on the listing, keyed by attribute key, values in base units. Choice values store the option code, not the label. Ranges store `{ "min": n, "max": n }`.

For filters and facet counts, a projection table `listing_attribute_index` holds one row per filterable attribute value: `listing_id`, `attribute_key`, `value_text`, `value_number`, `value_bool`, `city_id`, `category_id`, `status`. The service writes it in the same transaction as the listing. It lets the database answer range filters and facet counts with ordinary indexes instead of JSON expressions, and it lets search handle thousands of attribute combinations without a new index per attribute. A GIN index on the JSON stays for equality filters and for admin tools.

Alternative considered and rejected: one table per category. It gives strict columns but multiplies migrations, queries and API shapes by the number of categories.

### 6.4 Shared attribute groups

| Group | Attributes | Mounted on |
|---|---|---|
| `condition` | `condition` (new, like new, used, for parts), `warranty_months` | Vehicles, parts, electronics, home, fashion, kids, hobbies, business equipment |
| `brand_model` | `brand`, `model` (dependent), `year_of_manufacture` | Electronics, vehicles, appliances, equipment |
| `delivery` | `delivery` (pickup, seller delivers, courier), `delivery_cost_note` | All product categories |
| `seller_contact` | `contact_phone`, `contact_whatsapp`, `contact_hours` | All categories (see contact rules in section 8) |
| `location` | `neighborhood`, `address_note`, `coordinates` | All categories except resumes and some services |
| `negotiation` | Price negotiable flag | All sale categories (covered by price model) |
| `vehicle_identity` | `make`, `model`, `year`, `vin` (sensitive), `plate_registered` (yes or no) | All vehicle categories |
| `property_core` | `area_m2`, `rooms`, `bedrooms`, `bathrooms`, `floor`, `total_floors`, `year_built` | Real estate and stays (subsets by node) |
| `property_services` | `water_supply`, `electricity_supply`, `has_guard`, `has_fence`, `has_camera`, `parking_spaces`, `road_access` | Real estate |
| `legal_document` | `document_type`, `title_holder` | Real estate sale, land, vehicles for sale |

## 7. Attribute catalogs per category

Types: T text, LT long text, I integer, D decimal, B boolean, C choice, MC multi choice, Y year, R range. Filter: E equals, M multi, R range, B boolean, - none. Req: A always, P on publish.

Common to every listing (core columns, not attributes): title, description, category, listing type, price model, price, price period, city, region and neighbourhood, photos, status, expiry, language.

### 7.1 Real estate

Shared across apartments, houses, rooms, commercial, offices, warehouses:

| Key | Type | Filter | Req | Notes |
|---|---|---|---|---|
| `area_m2` | D | R | P | Built area |
| `plot_area_m2` | D | R | P for houses, land | |
| `rooms` | I | M | - | Counts as living rooms |
| `bedrooms` | I | M | P for apartments, houses | |
| `bathrooms` | I | M | - | |
| `floor` | I | R | - | Apartments, offices |
| `total_floors` | I | - | - | |
| `year_built` | Y | R | - | |
| `building_condition` | C | M | - | new, good, to renovate |
| `furnished_state` | C | M | - | unfurnished, semi, furnished. Rentals only |
| `document_type` | C | M | P for sale | Option set of land and property title types (certificat d'enregistrement, livret de logeur, contrat de location, acte de vente, other) |
| `water_supply` | C | M | - | none, public, borehole, tanker, river |
| `electricity_supply` | C | M | - | none, grid, generator, solar, mixed |
| `parking_spaces` | I | R | - | |
| `has_guard`, `has_fence`, `has_camera` | B | B | - | |
| `road_access` | C | M | - | |
| `amenities` | MC | M | - | Option set of property amenities (existing amenity catalog migrates here) |
| `pets_policy`, `smoking_policy` | C | M | - | Rentals only |
| `available_from` | DATE | R | - | Rentals |
| `deposit_months` | D | - | - | Long rentals |

Per node differences: land has `plot_area_m2` required, `fenced_plot`, `zoning` (residential, commercial, agricultural, mixed), `servicing` (water and power connected) and no rooms. Rooms and studios have `shared_bathroom`, `shared_kitchen`, `tenant_profile` (any, students, couples, women, men, professionals). Commercial and offices have `frontage_m`, `ceiling_height_m`, `suitable_for` (shop, restaurant, clinic, office), `three_phase_power`. Event halls have `capacity_guests`, `catering_allowed`, `sound_system`.

Listing types: sell, rent long, rent short (only in travel stays by default, see D-C5). Price periods: one time or month. Expiry: 60 days. Photos: 3 to 30. Contact reveal on.

### 7.2 Travel stays

Same `property_core` and `property_services` groups, plus:

| Key | Type | Filter | Req | Notes |
|---|---|---|---|---|
| `max_guests` | I | R | A | |
| `beds` | I | R | - | |
| `check_in_from`, `check_in_until`, `check_out_by` | T | - | P | Times, validated |
| `min_nights` | I | R | - | |
| `house_rules` | LT | - | - | |
| `breakfast_included` | B | B | - | |
| `cancellation_policy` | C | M | - | flexible, moderate, strict |
| `instant_booking` | B | B | - | Only when the reservations module is mounted |
| `amenities` | MC | M | - | Same catalog |

Listing type: rent short. Price period: night. The reservations vertical module attaches here: availability calendar, holds, bookings, reviews of stays. Existing `inventory`, `reservations`, `reviews`, `pricing` modules keep working and become modules mounted on this subtree (section 13).

### 7.3 Vehicles

| Key | Type | Filter | Req | Applies to |
|---|---|---|---|---|
| `make` | C | M | A | All |
| `model` | C (dependent on make) | M | A | All |
| `year` | Y | R | A | All except bicycles |
| `mileage_km` | I | R | P | Cars, motorcycles, trucks, buses |
| `fuel` | C | M | P | petrol, diesel, hybrid, electric, LPG |
| `gearbox` | C | M | P | manual, automatic, semi |
| `body_type` | C | M | - | Cars: sedan, SUV, hatchback, pickup, van, coupe, wagon |
| `drive` | C | M | - | front, rear, all |
| `engine_cc` | I | R | - | |
| `power_hp` | I | R | - | |
| `seats` | I | M | - | |
| `colour` | C | M | - | |
| `doors` | I | M | - | |
| `steering_side` | C | M | - | left, right |
| `condition` | C | M | A | new, used, damaged |
| `registration_status` | C | M | - | registered in DRC, imported not cleared, foreign plates, not registered |
| `customs_cleared` | B | B | - | Important for DRC imports |
| `previous_owners` | I | R | - | |
| `accident_history` | C | M | - | none, minor, major, unknown |
| `service_history` | B | B | - | |
| `vin` | T | - | - | Sensitive, never public |
| `exchange_possible` | B | B | - | |
| `with_driver` | B | B | - | Rentals |
| `cargo_capacity_kg` | I | R | - | Trucks, vans |
| `axles` | I | M | - | Trucks |
| `hours_used` | I | R | - | Machinery |

Listing types: sell, hire (vehicle rental and driver hire). Price periods: one time, day, week, month. Expiry: 45 days. Photos: 5 to 40. Contact reveal on. Moderation: standard plus duplicate detection by VIN and photos.

Reference data: `vehicle_makes` and `vehicle_models` option sets, curated by staff in the admin app, seeded with the models seen in the DRC market. Models are scoped by vehicle type (car, motorcycle, truck).

### 7.4 Parts and accessories

| Key | Type | Filter | Req |
|---|---|---|---|
| `part_condition` | C (new, used, refurbished) | M | A |
| `compatible_make` | MC | M | P |
| `compatible_model` | MC | M | - |
| `compatible_years` | R | R | - |
| `part_number` | T | - | - |
| `brand` | C | M | - |
| `quantity` | I | - | - |
| `tyre_size` | T | M | Tyres only |
| `tyre_season` | C | M | Tyres |
| `oem_or_aftermarket` | C | M | - |

Listing types: sell. Expiry: 45 days. Photos: 1 to 15.

### 7.5 Electronics

| Key | Type | Filter | Req | Applies to |
|---|---|---|---|---|
| `brand` | C | M | A | All |
| `model` | T or C | - | P | All |
| `condition` | C | M | A | All |
| `warranty_months` | I | R | - | All |
| `storage_gb` | C | M | - | Phones, tablets, laptops |
| `ram_gb` | C | M | - | Phones, laptops, desktops |
| `screen_inch` | D | R | - | Phones, tablets, laptops, TVs |
| `colour` | C | M | - | Phones |
| `dual_sim` | B | B | - | Phones |
| `battery_health_pct` | I | R | - | Used phones |
| `imei_verified` | B | B | - | Phones. The IMEI itself is sensitive |
| `processor` | C | M | - | Laptops, desktops |
| `os` | C | M | - | Phones, tablets, laptops |
| `resolution` | C | M | - | TVs, cameras |
| `power_w` | I | R | - | Audio, solar |
| `battery_wh`, `inverter_va`, `panel_w` | I | R | - | Solar and power |
| `accessories_included` | MC | M | - | Charger, box, case, receipts |

Listing types: sell, wanted. Expiry: 30 days. Photos: 2 to 12. Used phones and laptops are the highest scam category: extra moderation rules (section 9).

### 7.6 Home and garden

Common: `condition`, `brand`, `material` (C), `colour` (C), `dimensions` (T), `assembly_required` (B). Furniture: `furniture_type`, `seats`, `room` (living, bedroom, kitchen, office, outdoor). Appliances: `energy_class`, `capacity` (D, unit by node), `power_w`, `voltage`, `warranty_months`, `inverter` (B). Building materials: `material_type`, `quantity`, `unit` (bag, piece, m2, ton), `bulk_price_note`. Generators: `power_kva`, `fuel`, `hours_used`, `phase`.

Listing types: sell, wanted, give away. Expiry: 30 days. Photos: 1 to 15.

### 7.7 Fashion

Common: `condition` (new with tag, new, used), `brand` (C or T), `size` (C, option set depends on node: clothing sizes, shoe sizes, kids age), `gender` (C), `colour` (C), `material` (C), `season`. Fabrics: `fabric_type` (wax, kitenge, lace), `length_m`, `pattern`. Beauty: `volume_ml`, `expiry_date`, `skin_type`.

Listing types: sell, wanted. Expiry: 30 days. Photos: 1 to 10.

### 7.8 Jobs

Jobs do not behave like products. The record is an employer posting or a candidate resume, and the contact is an application, not a chat reveal.

Vacancy:

| Key | Type | Filter | Req |
|---|---|---|---|
| `employer_name` | T | - | A |
| `industry` | C | M | A |
| `job_title` | T | - | A (also the listing title) |
| `contract_type` | C (permanent, fixed term, internship, daily, freelance) | M | A |
| `schedule` | C (full time, part time, shifts, remote) | M | P |
| `salary` | RANGE_MONEY_CDF with period (hour, day, month) | R | P (or hidden) |
| `salary_hidden` | B | - | - |
| `experience_years` | C (none, 1, 3, 5, 10) | M | P |
| `education_level` | C | M | - |
| `languages` | MC (French, English, Lingala, Swahili, Kikongo, Tshiluba) | M | - |
| `positions_count` | I | - | - |
| `benefits` | MC (transport, housing, meals, insurance, bonus) | M | - |
| `application_deadline` | DATE | R | - |
| `apply_method` | C (in app, phone, email, external link) | - | A |
| `work_location_type` | C (on site, remote, hybrid) | M | - |

Resume: `desired_position`, `industry`, `experience_years`, `education_level`, `languages`, `expected_salary` (range), `availability`, `cv_file` (private attachment, shown only to applicants the candidate answers), `contact` hidden by default. Resumes are visible to employers with a business seller account only (D-C7).

Listing types: vacancy, resume. Price: salary range, not a price. Expiry: 30 days. Photos: optional, 0 to 3 for vacancies (logo), 0 to 1 for resumes (portrait, optional). Vertical module: applications (apply, track status, employer inbox, interview scheduling later). Chat stays available after an application.

### 7.9 Services

| Key | Type | Filter | Req |
|---|---|---|---|
| `service_type` | C (by node) | M | A |
| `pricing_basis` | C (per hour, per day, per job, per m2, from price, on quote) | M | A |
| `service_area` | MC (neighbourhoods or whole city) | M | P |
| `experience_years` | C | M | - |
| `provider_type` | C (individual, company) | M | A |
| `has_own_tools` | B | B | - |
| `available_days` | MC | M | - |
| `emergency_service` | B | B | - |
| `certifications` | MC | M | - |
| `portfolio_links` | URL list | - | - |
| `languages` | MC | M | - |

Listing types: offer service, wanted. Price models: from, range, on request, fixed. Expiry: 60 days. Photos: 0 to 15. Vertical module (later): quotes and appointments.

### 7.10 Business and equipment

Business for sale: `business_type`, `years_operating`, `monthly_revenue_range` (hidden until contact), `monthly_profit_range`, `employees`, `includes` (MC: premises, stock, equipment, licences), `reason_for_sale`. Equipment: `condition`, `brand`, `year`, `power`, `capacity`, `hours_used`, `warranty_months`, `invoice_available`. Raw materials and wholesale: `unit`, `min_order_quantity`, `price_per_unit`, `origin`, `certifications`, `lead_time_days`. Wholesale listings use `PER_UNIT` price periods.

Expiry: 60 days. Photos: 2 to 20. Seller type: business accounts only for wholesale (D-C7).

### 7.11 Agriculture and food

Produce: `product`, `variety`, `quantity`, `unit`, `harvest_date`, `quality_grade`, `organic`, `origin_region`, `delivery_radius_km`, `min_order_quantity`. Livestock: `species`, `breed`, `age_months`, `sex`, `weight_kg`, `vaccinated`, `health_certificate`, `quantity`. Seeds and fertiliser: `crop`, `variety`, `weight_kg`, `certified`, `brand`. Processed food: `product`, `weight_g`, `expiry_date`, `packaging`, `certifications`.

Expiry: 21 days for perishable produce, 45 days otherwise. Photos: 1 to 10.

### 7.12 Kids, hobbies, animals

Kids: `age_range` (MC), `condition`, `brand`, `safety_standard_note`. Hobbies: sports (`sport`, `size`), instruments (`instrument_type`, `brand`, `condition`), books (`language`, `author`, `isbn`), tickets (`event_name`, `event_date`, `venue`, `seat_info`; no resale above face value policy, D-C8), collectibles (`era`, `authenticity_note`). Animals: `species`, `breed`, `age_months`, `sex`, `vaccinated`, `pedigree`, `microchipped`, `health_note`, `price_includes` (vaccination, registration); prohibited species list enforced by moderation rules (section 9).

Expiry: 30 days. Photos: 1 to 10.

## 8. Rules matrix per category

Stored as data on the category row or a rules table, not in code.

| Category | Listing types | Price models | Expiry days | Photos min to max | Contact | Seller types | Moderation level |
|---|---|---|---|---|---|---|---|
| Real estate | sell, rent long | fixed, negotiable, on request | 60 | 3 to 30 | reveal after sign in | individual, business | Standard, document check optional |
| Travel stays | rent short | fixed per night | 90 | 5 to 40 | in-app only until booking | individual, business | Strict, verification of property |
| Vehicles | sell, hire, wanted | fixed, negotiable, from | 45 | 5 to 40 | reveal | individual, business | Standard plus duplicates by VIN |
| Parts | sell, wanted | fixed, negotiable | 45 | 1 to 15 | reveal | individual, business | Light |
| Electronics | sell, wanted | fixed, negotiable | 30 | 2 to 12 | reveal | individual, business | Strict for used phones and laptops (IMEI note, price anomaly) |
| Home and garden | sell, wanted, give away | fixed, negotiable, free | 30 | 1 to 15 | reveal | individual, business | Light |
| Fashion | sell, wanted | fixed, negotiable | 30 | 1 to 10 | reveal | individual, business | Light |
| Jobs | vacancy, resume | range, hidden | 30 | 0 to 3 | apply in app, employer inbox | business for vacancies, individual for resumes | Strict (fraud and fee requests) |
| Services | offer, wanted | from, range, on request | 60 | 0 to 15 | reveal | individual, business | Standard |
| Business | sell, wanted | fixed, negotiable, on request | 60 | 2 to 20 | reveal after sign in | business | Standard |
| Agriculture | sell, wanted | fixed, per unit | 21 to 45 | 1 to 10 | reveal | individual, business | Light, livestock health rules |
| Kids | sell, wanted, give away | fixed, free | 30 | 1 to 10 | reveal | individual, business | Light, safety item rules |
| Hobbies | sell, wanted, exchange | fixed, negotiable, free | 30 | 1 to 10 | reveal | individual, business | Light, ticket rules |
| Animals | sell, give away | fixed, free | 30 | 1 to 10 | reveal | individual, business | Strict, prohibited species |

Defaults can be overridden per node (apartments versus land). Overrides are explicit rows.

## 9. Moderation and trust per category

- Moderation levels: `LIGHT` (automated checks, sampled review), `STANDARD` (review queue with SLA), `STRICT` (review queue plus identity verification of the seller).
- Automated checks run before the review queue and can reject, flag or pass: banned words per language, phone numbers or links inside description (policy per category, because contact reveal is a feature), duplicate detection (title similarity, image hashes, VIN, IMEI hash, plot coordinates), price anomaly against category medians, posting velocity per user and per device, new account limits.
- Report reasons become category aware: common (spam, fraud, offensive, wrong category, sold) plus per category extras (vehicle: odometer fraud, stolen; job: asks for fee; animal: illegal species; ticket: fake).
- Staff permission scoped by category (section 16).
- Seller trust: verification levels (phone verified, ID verified, business verified), badge on cards and detail, visible response rate, per-seller strikes with automatic limits.
- Prohibited items list per category, in data, shown in the posting flow and used by checks.

## 10. Content and languages

- Listing text has one source language chosen by the seller (`source_locale`) and a `listing_translations` table for other languages: `listing_id`, `locale`, `title`, `description`, `origin` (`SELLER`, `MACHINE`, `STAFF`), `reviewed_at`. English and French remain required UI languages, but a listing no longer needs both texts. Public pages show the visitor's language when a translation exists, otherwise the source with a "translated from" note once machine translation is enabled.
- Existing `title_en/title_fr/description_en/description_fr` migrate into `listing_translations` with `origin = SELLER`, and the source locale is French when both exist and French is longer, otherwise the non-empty one (backfill rule, reviewed with the owner, D-C2).
- Category names, attribute labels, option labels and help texts use the same translation approach in `category_translations`, `attribute_translations`, `option_translations`. UI chrome stays in `packages/i18n`.
- Search indexes both the source text and available translations.
- Adding Lingala or Swahili later means adding a locale row and filling translations, not a schema change.

## 11. Locations

Replace the enum and CHECKs.

| Table | Fields |
|---|---|
| `cities` | `code`, `country_code`, `timezone`, `default_language`, `active`, `launched_at`, `center point`, `bounds` |
| `regions` | `id`, `city_code`, `parent_id`, `level` (`CITY`, `COMMUNE`, `NEIGHBORHOOD`), `slug`, translated names, geometry optional |
| `listings.city_code` | Foreign key to `cities` instead of CHECK |
| `listings.region_id` | Neighbourhood or commune reference, so filters select from a list (rule 21) and counts are exact |
| `listings.location` | PostGIS `geography(Point)` plus `location_precision` (`EXACT`, `APPROXIMATE`, `HIDDEN`) |

The `kernel::City` type stays as a typed handle but is loaded from the table at start and refreshed on change. All `CHECK (city_id IN ...)` constraints are replaced with foreign keys in one migration series (section 15). The city selector in the clients already reads the list from the API.

Neighbourhood seeds for Goma and Kinshasa come from the neighbourhood values already stored on offers plus a curated list reviewed by the owner.

## 12. Price, money and monetisation fields

Core columns on the listing:

| Column | Notes |
|---|---|
| `price_model` | `FIXED`, `NEGOTIABLE`, `FROM`, `RANGE`, `ON_REQUEST`, `FREE`, `EXCHANGE` |
| `price_cdf` | Nullable bigint. Required for `FIXED`, `NEGOTIABLE`, `FROM`. Minimum for `RANGE` |
| `price_max_cdf` | Nullable. Maximum for `RANGE` |
| `price_period` | `ONE_TIME`, `HOUR`, `DAY`, `NIGHT`, `WEEK`, `MONTH`, `YEAR`, `PER_UNIT` |
| `price_unit` | For `PER_UNIT`: option code (kg, bag, piece, m2) |

All money stays in CDF (decision D3). Each category row lists the allowed models and periods, and a database trigger or service validator rejects listings outside them. The old `offers_price_period_check` is replaced by that data driven validation.

Monetisation hooks designed now, built later (not part of the first go live): `listing_promotions` (type `BUMP`, `TOP`, `FEATURED`, `HIGHLIGHT`, `URGENT`; starts, ends, price paid), ranking signals in the search projection, and per category plan weights (`plan_category_limits`). The tables are created empty so ranking and quotas do not need another migration later.

## 13. Target data model

Names below are proposals (D-C4 covers table naming). Types abbreviated. Every business row carries `city_code`.

### 13.1 Taxonomy and definitions

```
categories
  id, parent_id, slug, level, path (ltree or text path), position, icon, status (ACTIVE, HIDDEN, RETIRED),
  listing_types text[], price_models text[], price_periods text[],
  expiry_days, photos_min, photos_max, moderation_level, contact_mode, seller_types text[],
  allows_wanted bool, vertical_modules text[], created_at, updated_at
category_cities (category_id, city_code, enabled)
category_translations (category_id, locale, name, short_name, description, seo_title, seo_description)

attribute_groups (id, key, position)
attribute_definitions
  id, key, group_key, value_type, unit, option_set_id, depends_on_key,
  min_value, max_value, step_value, max_length, pattern,
  filterable, searchable_weight, sortable, sensitive, status, version
attribute_translations (attribute_id, locale, label, help)
category_attributes (category_id, attribute_id OR group_key, position, required, show_on_card, card_position, show_on_detail, filter_position, overrides jsonb)
option_sets (id, key, status)
options (id, option_set_id, parent_option_id, code, position, status, meta jsonb)
option_translations (option_id, locale, label)
```

### 13.2 Listings

```
listings                      (rename of offers)
  id, record_number, city_code, region_id, owner_id, seller_user_id,
  category_id, listing_type, status (DRAFT, PENDING, LIVE, PAUSED, EXPIRED, REMOVED, REJECTED, CHANGES_REQUESTED),
  source_locale, title, description (source language),
  price_model, price_cdf, price_max_cdf, price_period, price_unit,
  attributes jsonb, asset_id (nullable), location geography, location_precision,
  contact_mode, expires_at, published_at, paused_at, removed_at, reminder_sent_at,
  moderation_reason_code, moderation_guidance, version, created_at, updated_at
listing_translations (listing_id, locale, title, description, origin, reviewed_at)
listing_revisions             (rename of offer_revisions, with category_id, attributes, price fields)
listing_media                 (rename of offer_media)
listing_attribute_index       (projection for filters and facets)
listing_search                (projection for text and ranking, rename and extension of offer_search)
listing_engagement_daily      (aggregate counters, replaces per-session rows for reads)
listing_threads, listing_messages, listing_contact_reveals, listing_reports   (renames)
listing_promotions            (empty at launch)
```

### 13.3 Assets and verticals

```
assets                        (rename of stay_properties, stripped to what verticals need)
  id, owner_id, city_code, kind (PROPERTY), name, address, location, facts jsonb, status, version
asset_units / inventory / reservations / pricing / reviews / cases / tasks   (existing stay tables keep their data and rename prefix only where needed)
```

Decision D-C3: stays and managed properties keep a real `assets` record because inventory and reservations need one. Real estate sale listings do not need an asset. The existing standalone listings (property_id null) stay standalone.

### 13.4 Plans, permissions, others

```
plan_category_limits (plan_id, category_id nullable, active_limit, weight)
permission scopes: add CATEGORY scope type (scope_id = category id, applies to subtree)
```

## 14. Search, facets and URLs

### 14.1 Search projection

`listing_search` stores, per listing: category path, city, region, listing type, price number, source and translated text vectors, attribute text for searchable attributes, location, a quality score (completeness, photo count, seller trust, freshness), a promotion score and the owner plan weight. Ranking formula is data driven (weights in settings) so it can change without a migration.

The query service builds SQL from: category (subtree), city and region, listing type, price range, attribute filters (from `listing_attribute_index`), text query, location radius, sort. The service is behind a trait so a Meilisearch or Typesense backend can be introduced behind the same API when volume demands it, fed from the outbox.

### 14.2 Facets

Facet definitions come from `category_attributes.filterable` for the current category. The facet endpoint returns for each filter its widget, options with counts (counts computed from `listing_attribute_index` with the other active filters applied), and ranges. Counts are cached per category and city for short periods. The `Dim` enum in `announcements/facets` is replaced by this data driven mechanism.

### 14.3 URLs

- `/{city}/{category-path}` for category pages, for example `/goma/vehicles/cars`.
- `/{city}/{category-path}/{slug}-{id}` for listings. The id suffix prevents slug collisions and allows renames.
- Query filters stay readable: `?bedrooms=2,3&price_max=1500000&region=himbi`.
- Category slug changes create redirects. Slugs are translated per language only if D-C9 says so (default: English slug everywhere, translated labels).
- Sitemap index with one sitemap per city and top category, paginated, with `lastmod`. Structured data per category family: `Product`, `Vehicle`, `JobPosting`, `RealEstateListing` or `Residence`, `Service`. `hreflang` for translations.

## 15. Migration plan

All migrations are forward-only SQL in `backend/migrations/`, numbered after `00079`. Back up the dev database into `backups/` before each schema migration. Verify row counts against the dump after rename migrations. Never edit a migration that has run.

### Phase 0: decisions and fixtures (no schema change)

1. Owner answers D-C1 to D-C10.
2. Build the category tree and attribute catalogs as seed files reviewed by the owner (CSV or SQL in `backend/seeds/catalog/`).
3. Write the mapping tables below as tests (golden files) so the backfill is verifiable.

### Phase 1: foundations (additive)

4. `cities` and `regions` tables, filled from the enum and existing neighbourhood values.
5. Taxonomy tables (13.1) with seeds for all categories, attribute groups, option sets and translations.
6. Listing translations table, populated by backfill from the current columns.
7. New listing columns added to `offers` (still named offers): `category_id`, `listing_type`, `price_model`, `price_max_cdf`, `price_unit`, `attributes jsonb`, `source_locale`, `region_id`, `location`, `location_precision`, `contact_mode`.

### Phase 2: backfill

8. Map `property_type` and `offer_kind` to category and listing type (table below).
9. Build `attributes` from the real-estate columns and from the linked `stay_properties` facts, applying the key mapping below. Verify per listing that the old columns and the new attributes agree (SQL comparison query as a test).
10. Backfill `listing_attribute_index` and the new search projection.
11. Set `price_model` from the existing price and "price on request" flag.

Mapping property type to category:

| Current `property_type` | Category slug |
|---|---|
| PLOT | `real-estate/land` |
| HOUSE | `real-estate/houses` |
| VILLA | `real-estate/houses` (attribute `house_kind = villa`) |
| APARTMENT | `real-estate/apartments` |
| ROOM | `real-estate/rooms-studios` |
| STUDIO | `real-estate/rooms-studios` |
| GUEST_HOUSE | `travel-stays/stay-guest-houses` when kind is rent_nightly, otherwise `real-estate/houses` |

Mapping offer kind to listing type and category tweak:

| Current `offer_kind` | New listing type | Note |
|---|---|---|
| `sale` | `SELL` | |
| `rent_long` | `RENT_LONG` | |
| `rent_nightly` | `RENT_SHORT` | Category moves to the `travel-stays` subtree (houses, apartments, guest houses) |

Mapping columns to attributes:

| Current column | New attribute key |
|---|---|
| `area_sqm` | `area_m2` |
| `plot_area_sqm` | `plot_area_m2` |
| `bedrooms`, `bathrooms`, `rooms` | same keys |
| `document_type` | `document_type` (option codes verified against the new option set) |
| `pets_policy`, `smoking_policy` | same keys |
| `amenities` (array of codes) | `amenities` (multi choice, option codes equal old amenity codes) |
| `neighborhood` | `region_id` plus `address_note` |
| `address_line` | `address_note` |
| property `furnished_state`, `building_condition`, `water_supply`, `electricity_supply`, `has_guard`, `has_fence`, `has_camera`, `fenced_plot`, `parking_spaces`, `floor_number`, `total_floors`, `year_built`, `road_access` | same keys (`floor_number` becomes `floor`) |

### Phase 3: switch reads and writes

12. New category and attribute services in `domain/src/catalog` (new module `categories`, `attributes`, `options`) with admin CRUD, public read endpoints and validators.
13. Listing create, update, revision and publish use category rules and attribute validation. Old real-estate columns are no longer written.
14. Facet, search and detail endpoints switch to the new projections and definitions.
15. Dual-read verification period on dev: run old and new search and compare result sets for a fixed list of queries (golden queries file).

### Phase 4: renames and cleanup

16. Rename tables and columns using `ALTER TABLE ... RENAME` (`offers` to `listings`, `offer_*` to `listing_*`, `stay_*` prefixes as decided in D-C4). Update dependent views and triggers in the same migration. Keep compatibility views for one release if any external reader exists (there should be none).
17. Drop the real-estate columns from the listing table, the `property_types`, `property_type_offer_kinds`, `offer_kinds`, `city_offer_kinds` tables and the `Dim` enum code after a clean parity run. Drop is allowed here because the data is migrated and verified, but only in a separate, later migration after Phase 3 passes in staging.
18. Replace `CHECK (city_id IN ...)` constraints with foreign keys to `cities`. Remove `OFFER_KINDS` env product switch, replaced by category and listing type enablement per city.

### Phase 5: related fixes in the same window

19. Photos: public bucket or CDN with permanent keys for listing media, generated derivatives (thumbnail, card, detail, WebP), per category photo limits enforced.
20. Engagement: daily aggregate table fed by a job, raw events partitioned by month with retention.
21. Plans: `plan_category_limits`, quota check by category and weight.
22. Permissions: category scope in the kernel `Access` checks and the admin moderator presets.

## 16. Permissions

- New permissions: `categories.read`, `categories.write`, `attributes.write`, `options.write`, `moderation.category` (scoped), `promotions.write`.
- New scope type `CATEGORY` (subtree). `Access::require_scoped` accepts a category id and matches grants on the category or any ancestor.
- Presets: Category moderator (moderate listings, resolve reports within the category), Catalog manager (edit taxonomy and attribute definitions), Trust and safety lead (cross category).
- Seller capabilities by category: business-only categories enforce `seller_types` on publish.

## 17. API surface

Public:

- `GET /api/public/categories` (tree with counts per city, translated names, icons)
- `GET /api/public/categories/{id}/schema` (attribute definitions, option sets, rules for forms and filters)
- `GET /api/public/listings` (replaces the current announcements search; `category`, `type`, `city`, `region`, filters, sort, page, pageSize)
- `GET /api/public/listings/facets` (filters with counts for the current selection)
- `GET /api/public/listings/{id}`, seller pages, suggestions

Owner:

- Create, update, revision, publish, pause, renew listings with category and attributes validated against the schema endpoint.
- Draft endpoints keep working with partially filled attributes (required on publish only).
- Applications inbox for jobs (module).

Admin:

- Category tree CRUD with drag order, enable per city, rules editor.
- Attribute definitions and groups CRUD with preview of the generated form and filter.
- Option sets editor including dependent options and bulk import (CSV).
- Moderation queues filtered by category, per category rules and banned words.
- Reports for category taxonomy health (listings with missing required attributes, unused attributes).

Validation errors are typed codes (`ATTRIBUTE_REQUIRED`, `ATTRIBUTE_OUT_OF_RANGE`, `ATTRIBUTE_OPTION_INVALID`, `CATEGORY_LISTING_TYPE_NOT_ALLOWED`, `CATEGORY_PRICE_MODEL_NOT_ALLOWED`, `CATEGORY_PHOTOS_OUT_OF_RANGE`) with parameters naming the attribute key, so clients show a message next to the right field.

## 18. Client changes

Web (guest):

- Home: category tiles from the tree (level 1), with icons and counts. Category pages with sub-category chips and schema driven filters.
- Listing card: shows up to three attributes by `show_on_card` order and the price using the price model formatter (from, range, negotiable, free).
- Listing detail: grouped attribute sections from `show_on_detail`, category specific blocks (job apply, vehicle gallery, property map).
- Search: category scoped autosuggest, saved searches later.
- Posting wizard: category picker, then a form generated from the schema endpoint with grouped steps. Components: `AttributeField` per value type (number with unit, choice, dependent choice, multi choice chips, range, date, year, phone) in `packages/ui-web`, one file per component, logic in hooks (rule 17).

Owner app:

- Posting and editing use the same generated form. Mobile first at 375px. Seller dashboard filters by category. Plans screen shows per category limits.
- Modules registry: add `applications` for jobs and keep `reservations`, `calendar`, `rates` visible only when the seller has listings in categories that mount those modules.

Admin app:

- New modules: Categories, Attributes, Option sets, Rules, Category moderation queues, Taxonomy health.

Mobile app:

- Same schema driven form and filter rendering with native components in `packages/ui-native`. Shared logic (schema parsing, validation, formatting) lives in `packages/hooks` and `packages/utils` so web and mobile do not diverge.

Shared packages:

- `packages/types` gets the schema types, `packages/utils` gets `formatPrice(model, ...)`, attribute value formatters and validators mirroring the server rules for instant feedback. The server remains the authority.

## 19. AI assistant

- Prompts become category aware: a base prompt plus category blocks built from the definitions (`ai_hint`, required attributes, evidence rules).
- Tools take `category_id` and a generic `attributes` object. The evidence mechanism stays: every fact attribute needs its source. The list of fact fields is derived from definitions flagged `fact = true`, instead of the hardcoded set.
- Photo analysis tool receives the category so it extracts relevant features (vehicle photos: make guess, visible damage; electronics: brand and model text).
- Credit pricing and quotas stay unchanged for the first release.

## 20. Seeds and demo data

Rule 9 applies: every feature ships with realistic demo data covering each status and edge case.

- Seed the complete taxonomy and all attribute groups and option sets.
- Seed at least 8 listings per launch category in both cities, covering: draft, pending, live, paused, expired, rejected, changes requested, each price model, each listing type allowed, with and without photos, with sensitive attributes, with dependent choices (vehicle make and model), a job vacancy and a resume, a stay with reservations, a wanted ad.
- Seeds use `seed-*` ids. Existing real estate seeds are migrated by the backfill, and the seed files are updated to the new shape so a clean database loads correctly.

## 21. Testing and verification

- Rust unit tests: attribute validation per type, dependent options, category rule enforcement, price model validation, category inheritance, permission scope on subtree.
- Database tests: backfill parity (old columns equal new attributes for every migrated row), projection consistency, counts per facet against direct SQL.
- Golden search queries: a fixed list compared before and after the switch.
- API contract: regenerate the client after the owner rebuilds the binary, then type check all apps.
- Frontend: `bunx tsc` in each workspace. Visual checks at 375px in English and French for the posting flow, filters and detail pages of each launch category, dark mode, clean console.
- Load check on search and facets with 200 000 generated listings before go live.

## 22. Open decisions

| Id | Question | Default |
|---|---|---|
| D-C1 | Which categories are active at launch? | Real estate, travel stays, vehicles, parts, electronics, home and garden, fashion, jobs, services. Others seeded inactive |
| D-C2 | Backfill of listing language from en and fr columns | French source when both exist, translation rows for both |
| D-C3 | Keep an `assets` record only for stays and managed properties? | Yes. Sale listings stay standalone |
| D-C4 | Rename `offers` to `listings` and drop the `stay_` prefix now? | Yes, in Phase 4 with `ALTER RENAME` |
| D-C5 | Is short rental allowed outside travel stays? | No. Rent short only under travel stays |
| D-C6 | Attribute storage: JSON plus index projection (section 6.3) or EAV tables only? | JSON plus projection |
| D-C7 | Who may post vacancies and wholesale, who may view resumes? | Business sellers post vacancies and wholesale. Resumes visible to business accounts only |
| D-C8 | Ticket resale rules and prohibited items lists | Face value cap and blocked categories enforced by moderation rules, list approved by the owner |
| D-C9 | Translate category slugs per language? | No, English slugs, translated labels |
| D-C10 | Public or private storage for listing photos | Public bucket or CDN with permanent keys, private for chat, documents and CVs |
| D-C11 | Do wanted ads (`WANTED`) show in the same lists as offers? | Separate tab inside each category, same schema |
| D-C12 | Free ads and paid ads: any free listing limit per user per category? | Plan based, free plan limit applies across categories with per category weights |

## 23. Risks

| Risk | Mitigation |
|---|---|
| Backfill mistakes lose real estate facts | Parity SQL tests, dump before migration, row counts, keep old columns until Phase 4 is signed off |
| Over-modelling slows launch | Launch set limited by D-C1, schema supports the rest, tree tooling is admin driven |
| Schema driven forms feel generic | Per category layout hints, `show_on_card`, `group` ordering, and custom blocks for jobs and vehicles |
| Search latency on projections | Indexes on projection, cached facet counts, load test at 200 000 listings, engine abstraction ready |
| Moderation load grows with categories | Levels per category, automated checks first, category scoped moderators |
| Translation quality | Translations are optional and labelled by origin, staff review queue for machine translations |
| Attribute churn after launch | Versioned definitions, never reuse keys, retire by status, validation applies to new edits, existing values remain valid until edited |
| Breaking public URLs | Redirect table for old `offers` URLs and retired category slugs |

## 24. Acceptance checklist before go live

- No code path or table in the listing core mentions bedrooms, property type or offer kind.
- A new category with its own attributes can be added by an admin through the UI and seeds, with no code change, and appears in posting, filters, detail, search and moderation.
- All launch categories have seeds in both cities, filters verified, posting flow verified on a phone width in English and French.
- Backfill parity tests pass on a copy of the real data.
- Old URLs redirect. Sitemap index is generated.
- `CHECK (city_id IN ...)` constraints are gone. A third city can be added by inserting rows.
- Listing photos are served from cacheable URLs with derivatives.
- Engagement writes are aggregated and partitioned.
- Category scoped moderation works and is covered by tests.
- The AI assistant creates a draft correctly in at least real estate, vehicles and electronics.
- Docs updated: architecture, announcements plan, parity ledger rows, agent rules where they mention real estate only terms.

## 25. Suggested slicing for agents

One agent per slice, one set of files per agent (see `MUNGINI_AGENT_TASKS.md`).

1. Taxonomy and definitions backend (migrations, queries, services, admin API, seeds).
2. Locations backend (`cities`, `regions`, foreign keys).
3. Listing core migration (new columns, backfill, parity tests).
4. Listing services switch (create, update, revisions, publish, validators).
5. Search and facets projection and endpoints.
6. Media derivatives and public delivery.
7. Engagement aggregation.
8. Plans and permissions by category.
9. Admin app: categories, attributes, options, rules, moderation by category.
10. Web: category pages, filters, card and detail rendering.
11. Web and owner: schema driven posting and editing.
12. Jobs vertical (applications) and stays vertical alignment.
13. AI assistant category awareness.
14. Mobile schema driven screens.
15. SEO, sitemaps, redirects.

Slices 1 to 4 are sequential and block the rest. Slices 6, 7 and 8 can run in parallel after slice 3. Clients start after the endpoints of slices 1, 4 and 5 are in the generated API.


## 26. Audit corrections (02/12/2026)

Facts verified in the code before implementation; they override earlier sections where they differ.

1. The `city_id IN (...)` CHECK appears in 15 migration files, listed in section 2. `kernel::City` is a `Copy` handle over `&'static CityInfo` with consts `City::GOMA` and `City::KIN`. Loading cities from data means building the infos once at start and leaking them (`Box::leak`), so the handle stays `Copy`. A change to the city list takes effect after an API restart. This is accepted and documented.
2. `offers.property_id` is nullable since migration 00063 (standalone posts). Standalone offers carry their own `property_type`, `amenities`, `neighborhood`, `address_line` columns. The backfill must read these on standalone rows and read `stay_properties` facts only when `property_id` is set. `price_on_request` exists since 00055 and maps to `price_model = ON_REQUEST`.
3. `offer_search` is built by `refresh_offer_search` and triggers on `offers` and `stay_properties` (00068). It is replaced by `listing_search`; the old triggers are dropped in S12 after parity.
4. `offers_one_live_per_property_kind_idx` and the exclusivity rule (owner decision 30/11/2026, one kind per property) apply to rows with `property_id` only. They stay as they are.
5. Revisions (00056, 00057, 00064) have their own copies of the real-estate columns. S3 adds the generic columns to the revision table as well.
6. Reference taxonomy is system data needed in every environment, so it ships in idempotent numbered migrations (same pattern as 00039 and 00040). Demo listings and demo staff data go in `backend/seeds/` (`seed-*` ids) and are listed in `backend/seeds/00-order.txt`.
7. Deviation from section 15: the table renames (`offers` to `listings`, `offer_*` to `listing_*`) move from Phase 4 to the start of Wave 1 (slice S3a, migration 00081). Reason: every later slice then writes SQL against final names and no late sweep over every module is needed. Dropping the real-estate columns, `property_types`, `property_type_offer_kinds`, `offer_kinds`, `city_offer_kinds`, `offer_search` and the `Dim` enum code stays in S12 after parity passes. The `stay_properties` rename to `assets` is part of S10 (after parity of the reads). API paths change in S4 and S5, together with their consumers in the client slices; existing clients keep compiling against the old generated client until it is regenerated.
8. The existing `properties` module owns property types, accommodation categories, templates and the property catalog. The new taxonomy lives in a new domain module `catalog`. Until S12 the old and new taxonomies coexist.

## 27. Decisions (decided 02/12/2026)

All defaults of section 22 are approved.

| Id | Decision |
|---|---|
| D-C1 | Active at launch: real estate, travel stays, vehicles, parts, electronics, home and garden, fashion, jobs, services. The other five roots are seeded `HIDDEN` and enabled per city through `category_cities` |
| D-C2 | Source locale is French when both texts exist and French is longer (or equal), otherwise the non-empty one. Both texts become `listing_translations` rows with `origin = SELLER` |
| D-C3 | `assets` record only for stays and managed properties. Standalone listings stay standalone |
| D-C4 | Rename done. `offers` to `listings` and `offer_*` to `listing_*` in S3a. `stay_properties` to `assets` in S10. Other `stay_` prefixed tables keep their prefix unless a slice states otherwise |
| D-C5 | `RENT_SHORT` only under `travel-stays` |
| D-C6 | JSON `attributes` plus `listing_attribute_index` projection |
| D-C7 | Business sellers post vacancies and wholesale. Resumes visible to business accounts only |
| D-C8 | Ticket resale capped at face value by moderation rules. Prohibited lists live in data (`category_rules` table) and are reviewed by the owner before enabling the categories |
| D-C9 | English slugs everywhere, translated labels |
| D-C10 | Listing photos: public delivery through permanent keys and derivatives. Chat, documents, CVs and agent photos stay private |
| D-C11 | Wanted ads are a separate tab inside each category with the same schema (`listing_type = WANTED`) |
| D-C12 | Free plan limit counts across categories with per category weights (`plan_category_limits`); a category without a row uses weight 1 and the plan global limit |

## 28. Shared contract

Every agent builds against these names. Changes go through the lead.

### 28.1 Migration numbers

| Slice | Numbers | Content |
|---|---|---|
| S2 | 00080, 00082 | 00080 `cities`, `regions`, seeds of GOMA and KIN and neighbourhoods. 00082 replace every `CHECK (city_id IN ...)` with a foreign key to `cities(code)` (runs after the rename, so it uses final table names) |
| S3a | 00081 | `ALTER TABLE ... RENAME` of offers to listings and every `offer_*` table, their indexes, constraints, triggers, functions and views |
| S1 | 00083 to 00092 | Taxonomy tables, attribute system, option sets, translations, rules, category cities, permission scope support, system data for the full tree, groups, definitions, option sets (vehicle makes and models in their own files) |
| S3b | 00093 to 00098 | Generic listing columns, `listing_translations`, `listing_attribute_index`, backfill, parity functions, `listing_promotions` and `plan_category_limits` (empty) |
| S4 | 00099, 00100 | Service level schema needs (for example category rule enforcement helpers, outbox event names) |
| S5 | 00101 to 00104 | `listing_search`, ranking settings, suggestion indexes, geo indexes |
| S6 | 00105, 00106 | Media derivatives, public keys |
| S7 | 00107 to 00109 | `listing_engagement_daily`, partitioned raw events, retention |
| S8 | 00110 to 00114 | Plan category limits data, moderation rules, banned words, report reasons per category, seller trust |
| S9 | 00115, 00116 | Applications, resume visibility |
| S10 | 00117, 00118 | `stay_properties` to `assets`, vertical module attachment |
| S11 | 00119, 00120 | AI assistant category tables |
| S12 | 00121 to 00126 | Drop real-estate columns and old taxonomy, remove old search, redirect table |

An agent that needs more numbers asks the lead. A slice may leave numbers unused.

### 28.2 Table names

Final names from 00081 on: `listings`, `listing_media`, `listing_threads`, `listing_messages`, `listing_contact_reveals`, `listing_reports`, `listing_revisions` (and its child tables with the `listing_revision_` prefix), `listing_engagement`, `listing_search` (new, S5), `listing_attribute_index`, `listing_translations`, `listing_promotions`. Taxonomy: `categories`, `category_cities`, `category_translations`, `category_rules`, `attribute_groups`, `attribute_definitions`, `attribute_translations`, `category_attributes`, `option_sets`, `options`, `option_translations`. Locations: `cities`, `regions`. Plans: `plan_category_limits`. Closed vocabularies are `text` with a CHECK list, listed in 28.4.

### 28.3 Endpoints

All JSON is camelCase.

Public:
- `GET /api/public/cities`
- `GET /api/public/regions?city=GOMA&parent=...`
- `GET /api/public/categories?city=GOMA` returns the tree
- `GET /api/public/categories/{id}/schema?city=GOMA`
- `GET /api/public/option-sets/{key}/options?parent={code}&q=&page=&pageSize=`
- `GET /api/public/listings`, `GET /api/public/listings/facets`, `GET /api/public/listings/suggest`, `GET /api/public/listings/{id}`

Owner: `/api/owner/listings` with create, update, revision, publish, pause, renew, drafts, media. Admin: `/api/admin/categories`, `/api/admin/attributes`, `/api/admin/attribute-groups`, `/api/admin/option-sets`, `/api/admin/category-rules`, `/api/admin/cities`, `/api/admin/regions`, `/api/admin/listings` (moderation with `categoryId` filter), `/api/admin/taxonomy-health`, `/api/admin/translation-queue`.

### 28.4 Vocabularies

- `value_type`: `TEXT`, `LONG_TEXT`, `INTEGER`, `DECIMAL`, `BOOLEAN`, `CHOICE`, `MULTI_CHOICE`, `DATE`, `YEAR`, `PHONE`, `URL`, `MONEY_CDF`, `RANGE_INTEGER`, `RANGE_MONEY_CDF`
- `required`: `ALWAYS`, `ON_PUBLISH`, `NEVER`
- `filterable`: `NONE`, `EQUALS`, `MULTI`, `RANGE`, `BOOLEAN`
- `listing_type`: `SELL`, `RENT_LONG`, `RENT_SHORT`, `HIRE`, `OFFER_SERVICE`, `WANTED`, `EXCHANGE`, `GIVE_AWAY`, `VACANCY`, `RESUME`
- `price_model`: `FIXED`, `NEGOTIABLE`, `FROM`, `RANGE`, `ON_REQUEST`, `FREE`, `EXCHANGE`
- `price_period`: `ONE_TIME`, `HOUR`, `DAY`, `NIGHT`, `WEEK`, `MONTH`, `YEAR`, `PER_UNIT`
- `category.status`: `ACTIVE`, `HIDDEN`, `RETIRED`
- `moderation_level`: `LIGHT`, `STANDARD`, `STRICT`
- `contact_mode`: `REVEAL`, `REVEAL_SIGNED_IN`, `IN_APP`, `APPLY`
- `seller_type`: `INDIVIDUAL`, `BUSINESS`
- `location_precision`: `EXACT`, `APPROXIMATE`, `HIDDEN`
- `translation origin`: `SELLER`, `MACHINE`, `STAFF`
- `region level`: `CITY`, `COMMUNE`, `NEIGHBORHOOD`
- Attribute values in `listings.attributes`: text as string, numbers as number in base unit, boolean, choice as option code, multi choice as array of codes, date as `YYYY-MM-DD`, year as integer, range as `{ "min": n, "max": n }`.
- Attribute definition extras beyond section 6.1: `fact` boolean (AI evidence), `position`.

### 28.5 Public shapes

Category node: `{ id, parentId, slug, path, level, icon, position, name, shortName, listingCount, children }`.

Schema: `{ category: { id, slug, path, name, breadcrumb, rules: { listingTypes, priceModels, pricePeriods, expiryDays, photosMin, photosMax, moderationLevel, contactMode, sellerTypes, allowsWanted, verticalModules } }, groups: [{ key, label, position }], attributes: [{ key, groupKey, valueType, unit, label, help, required, min, max, step, maxLength, pattern, optionSet, dependsOnKey, filterable, searchableWeight, sortable, sensitive, fact, showOnCard, cardPosition, showOnDetail, position, filterPosition, aiHint, version }] }`. Option sets small enough (under 200 options) are inlined as `optionSets: { [key]: [{ code, parentCode, label, position, meta }] }`. Larger sets are fetched with the option endpoint.

Listing card: `{ id, recordNumber, title, price: { model, cdf, maxCdf, period, unit }, categoryId, categoryPath, listingType, cityCode, regionId, regionName, coverUrl, cardAttributes: [{ key, label, value, display }], publishedAt, sellerBadge }`.

### 28.6 Error codes

Typed codes, params name the attribute key where relevant: `CATEGORY_NOT_FOUND`, `CATEGORY_NOT_LEAF`, `CATEGORY_INACTIVE_IN_CITY`, `CATEGORY_SLUG_TAKEN`, `CATEGORY_HAS_CHILDREN`, `CATEGORY_LISTING_TYPE_NOT_ALLOWED`, `CATEGORY_PRICE_MODEL_NOT_ALLOWED`, `CATEGORY_PRICE_PERIOD_NOT_ALLOWED`, `CATEGORY_PHOTOS_OUT_OF_RANGE`, `CATEGORY_SELLER_TYPE_NOT_ALLOWED`, `ATTRIBUTE_KEY_TAKEN`, `ATTRIBUTE_KEY_INVALID`, `ATTRIBUTE_TYPE_IMMUTABLE`, `ATTRIBUTE_UNKNOWN`, `ATTRIBUTE_REQUIRED`, `ATTRIBUTE_OUT_OF_RANGE`, `ATTRIBUTE_OPTION_INVALID`, `ATTRIBUTE_TYPE_INVALID`, `ATTRIBUTE_PATTERN_INVALID`, `ATTRIBUTE_DEPENDENCY_INVALID`, `OPTION_SET_NOT_FOUND`, `OPTION_CODE_TAKEN`, `OPTION_NOT_FOUND`, `PRICE_REQUIRED`, `PRICE_RANGE_INVALID`, `CITY_NOT_FOUND`, `REGION_NOT_FOUND`, `REGION_CITY_MISMATCH`, `SOURCE_LOCALE_UNSUPPORTED`. Clients translate each through `packages/i18n`.

### 28.7 Permissions and scope

Constants in `kernel/src/permissions/names.rs`: `categories.read`, `categories.write`, `attributes.write`, `options.write`, `moderation.category`, `promotions.write`, `locations.write`. `Scope` in `kernel/src/permissions/grants.rs` gains `Category(category_id)`; `Grant::covers` and `Access::require_scoped` accept a category id and match grants on the category or any ancestor (ancestor ids are resolved by the caller from `categories.path`). Presets: `category_moderator`, `catalog_manager`, `trust_safety_lead`.

### 28.8 Locale files

New feature files in `packages/i18n` (en and fr): `categories`, `attributes`, `listingForm`, `listingFilters`, `catalogAdmin`, `applications`, `priceModels`, `locations`. The lead wires index lines.

### 28.9 Client driven contract details (from C1, decided 02/12/2026)

- Listing query keys accepted by `GET /api/public/listings` and facets: `q`, `type`, `category`, `region`, `price_min`, `price_max`, `sort`, `page`, `pageSize`, then per attribute `key` (EQUALS, BOOLEAN as `true`, MULTI as a comma list) or `key_min` and `key_max` (RANGE).
- Violations: `ATTRIBUTE_OUT_OF_RANGE` carries `params.kind` in `min`, `max`, `step`, `length`, `range` and `params.key`. Every attribute violation carries `params.key`.
- `category.breadcrumb` is `[{ id, slug, name }]`. The facet response is `{ filters: [{ key, widget, options: [{ code, label, count }], min, max }] }`.
- Large option sets (over 200 options) are never inlined; clients page them with the option endpoint.

## 29. Go-live checklist status

Maintained by the lead in `MUNGINI_AGENT_TASKS.md` under the claims table, one row per slice, and summarised in the final report. Items of section 24 are marked pass, fail or blocked with evidence there.
