# 3D category images: prompt for GPT image generation

Total images: 106 (9 parents, 97 children). One image per request, never a sheet or grid. Save each in the folder `category-images/` using the file name from the list.

## Master prompt (paste first, keep it in the conversation)

```text
You are generating a set of 3D icon illustrations for Mungini, a classifieds marketplace in the Democratic Republic of Congo. I will give you one category at a time. For every request produce exactly ONE image of ONE object. Never combine several categories in one image, never make a sheet, grid, collage or sprite. Wait for my next category after each image.

Style
- Premium 3D icon render, soft glossy clay and satin plastic with subtle glass highlights, rounded chunky forms, gentle bevels, slightly exaggerated proportions, friendly and modern.
- One single hero object that instantly reads as the category, built from at most 2 or 3 simple parts. No scene, no people, no hands, no environment, no ground plane, no cast shadow on a floor.
- Three quarter view from slightly above, the object rotated about 14 degrees counter clockwise, as if tilted. Soft studio lighting from the top left, a faint warm rim light on the right edge, soft ambient occlusion inside the object only.
- Square 1:1, 1024 x 1024 px, PNG with a fully TRANSPARENT background. The object fills about 70 percent of the canvas and is centered with even margin. Nothing touches the edges.
- Consistent camera, lighting, material, level of detail and corner radius across every image so the whole set looks like one family.

Color palette (use only these)
- Dominant: Mungini gold #F4AA2A as the main body, with #A25E07 for shaded sides and #FEF4DC for highlights.
- Secondary: Mungini emerald #1D7C50 for key details, panels and accents, with #298E5F for lighter parts and #176340 for shadow areas.
- Neutrals only when a part needs it (glass, screens, tyres, metal): ink #344256, night #171717, white #FFFFFF.
- Roughly 60 percent gold, 30 percent emerald, 10 percent neutral. No other hues, no rainbow, no gradients to pink or blue, no neon.
- The icon must stay readable on both a dark background (#171717) and a light background (#FFFFFF), so keep strong value contrast and avoid very dark or pure white outer silhouettes.

Hard rules
- No text, letters, numbers, logos, brand names, watermarks or UI frames.
- No outline strokes, no flat 2D look, no photo realism, no stock photo texture.
- No background, no shadow on the ground, no border, no tile or card shape around the object.
- Keep the silhouette simple so it still reads when shown at 54 px.
- Same orientation and size for every image in the set.

Output file name for each image is given in the request. Reply only with the image.
```

## Per request template

```text
Category: {NAME}
Parent category: {PARENT or none}
Lucide icon it replaces: {ICON}
Hero object: {a single object chosen from the hint below}
File name: {FILE}.png
Generate this one image now using the master style.
```

## Categories (one image each, in this order)

File names use the category path with `/` replaced by `__`. Children of a category are listed right under it. The icon column is the current Lucide icon, used only as a hint for the hero object.

| # | File | Category | Parent | Current icon |
|---|---|---|---|---|
| 1 | `category-images/real-estate.png` | Real estate | - | Building2 |
| 2 | `category-images/real-estate__apartments.png` | Apartments | Real estate | Building |
| 3 | `category-images/real-estate__houses.png` | Houses and villas | Real estate | House |
| 4 | `category-images/real-estate__rooms-studios.png` | Rooms and studios | Real estate | DoorOpen |
| 5 | `category-images/real-estate__land.png` | Plots and land | Real estate | LandPlot |
| 6 | `category-images/real-estate__commercial-premises.png` | Commercial premises | Real estate | Store |
| 7 | `category-images/real-estate__offices.png` | Offices | Real estate | Briefcase |
| 8 | `category-images/real-estate__warehouses.png` | Warehouses | Real estate | Warehouse |
| 9 | `category-images/real-estate__garages.png` | Parking and garages | Real estate | CircleParking |
| 10 | `category-images/real-estate__event-halls.png` | Event halls | Real estate | PartyPopper |
| 11 | `category-images/travel-stays.png` | Travel stays | - | Hotel |
| 12 | `category-images/travel-stays__stay-apartments.png` | Apartments by the night | Travel stays | Building |
| 13 | `category-images/travel-stays__stay-houses.png` | Houses and villas by the night | Travel stays | House |
| 14 | `category-images/travel-stays__stay-guest-houses.png` | Guest houses and rooms | Travel stays | BedDouble |
| 15 | `category-images/travel-stays__stay-hotels.png` | Hotels and lodges | Travel stays | Hotel |
| 16 | `category-images/vehicles.png` | Vehicles | - | Car |
| 17 | `category-images/vehicles__cars.png` | Cars | Vehicles | Car |
| 18 | `category-images/vehicles__cars__cars-used.png` | Used cars | Cars | Car |
| 19 | `category-images/vehicles__cars__cars-new.png` | New cars | Cars | Car |
| 20 | `category-images/vehicles__cars__cars-hire.png` | Cars for hire with driver | Cars | CarTaxiFront |
| 21 | `category-images/vehicles__motorcycles.png` | Motorcycles and scooters | Vehicles | Bike |
| 22 | `category-images/vehicles__trucks.png` | Trucks and vans | Vehicles | Truck |
| 23 | `category-images/vehicles__buses.png` | Buses and minibuses | Vehicles | Bus |
| 24 | `category-images/vehicles__machinery.png` | Heavy and farm machinery | Vehicles | Tractor |
| 25 | `category-images/vehicles__boats.png` | Boats | Vehicles | Ship |
| 26 | `category-images/vehicles__bicycles.png` | Bicycles | Vehicles | Bike |
| 27 | `category-images/vehicles__vehicle-rental.png` | Vehicle rental | Vehicles | KeyRound |
| 28 | `category-images/parts.png` | Parts and accessories | - | Wrench |
| 29 | `category-images/parts__car-parts.png` | Car parts | Parts and accessories | Cog |
| 30 | `category-images/parts__car-parts__engine-parts.png` | Engine | Car parts | Cog |
| 31 | `category-images/parts__car-parts__body-parts.png` | Body | Car parts | Car |
| 32 | `category-images/parts__car-parts__suspension-brakes.png` | Suspension and brakes | Car parts | Disc3 |
| 33 | `category-images/parts__car-parts__electrical-parts.png` | Electrical | Car parts | Zap |
| 34 | `category-images/parts__car-parts__interior-parts.png` | Interior | Car parts | Armchair |
| 35 | `category-images/parts__car-parts__filters.png` | Filters | Car parts | Filter |
| 36 | `category-images/parts__tyres-wheels.png` | Tyres and wheels | Parts and accessories | CircleDot |
| 37 | `category-images/parts__car-electronics.png` | Car electronics and audio | Parts and accessories | Radio |
| 38 | `category-images/parts__moto-parts.png` | Motorcycle parts | Parts and accessories | Cog |
| 39 | `category-images/parts__truck-parts.png` | Truck parts | Parts and accessories | Cog |
| 40 | `category-images/parts__auto-tools.png` | Accessories and tools | Parts and accessories | Hammer |
| 41 | `category-images/parts__oils-fluids.png` | Oils and fluids | Parts and accessories | Droplets |
| 42 | `category-images/electronics.png` | Electronics | - | Smartphone |
| 43 | `category-images/electronics__phones.png` | Phones | Electronics | Smartphone |
| 44 | `category-images/electronics__phones__smartphones.png` | Smartphones | Phones | Smartphone |
| 45 | `category-images/electronics__phones__feature-phones.png` | Feature phones | Phones | Phone |
| 46 | `category-images/electronics__phones__phone-parts.png` | Phone parts | Phones | Cpu |
| 47 | `category-images/electronics__tablets.png` | Tablets | Electronics | Tablet |
| 48 | `category-images/electronics__laptops.png` | Laptops | Electronics | Laptop |
| 49 | `category-images/electronics__desktops.png` | Desktop computers | Electronics | Monitor |
| 50 | `category-images/electronics__computer-accessories.png` | Computer accessories | Electronics | Mouse |
| 51 | `category-images/electronics__tv-video.png` | Televisions and video | Electronics | Tv |
| 52 | `category-images/electronics__audio.png` | Audio | Electronics | Speaker |
| 53 | `category-images/electronics__cameras.png` | Cameras | Electronics | Camera |
| 54 | `category-images/electronics__gaming.png` | Game consoles and games | Electronics | Gamepad2 |
| 55 | `category-images/electronics__solar-power.png` | Solar and power | Electronics | SunMedium |
| 56 | `category-images/electronics__networking.png` | Networking and telecom | Electronics | Router |
| 57 | `category-images/electronics__phone-accessories.png` | Phone accessories | Electronics | Headphones |
| 58 | `category-images/home-garden.png` | Home and garden | - | Sofa |
| 59 | `category-images/home-garden__furniture.png` | Furniture | Home and garden | Sofa |
| 60 | `category-images/home-garden__furniture__beds-mattresses.png` | Beds and mattresses | Furniture | BedDouble |
| 61 | `category-images/home-garden__furniture__sofas-chairs.png` | Sofas and chairs | Furniture | Armchair |
| 62 | `category-images/home-garden__furniture__tables.png` | Tables | Furniture | Table |
| 63 | `category-images/home-garden__furniture__wardrobes.png` | Wardrobes | Furniture | DoorClosed |
| 64 | `category-images/home-garden__furniture__office-furniture.png` | Office furniture | Furniture | Briefcase |
| 65 | `category-images/home-garden__appliances.png` | Appliances | Home and garden | Refrigerator |
| 66 | `category-images/home-garden__appliances__fridges-freezers.png` | Fridges and freezers | Appliances | Refrigerator |
| 67 | `category-images/home-garden__appliances__washing-machines.png` | Washing machines | Appliances | WashingMachine |
| 68 | `category-images/home-garden__appliances__air-conditioners-fans.png` | Air conditioners and fans | Appliances | Fan |
| 69 | `category-images/home-garden__appliances__cookers.png` | Cookers | Appliances | CookingPot |
| 70 | `category-images/home-garden__appliances__small-appliances.png` | Small appliances | Appliances | Microwave |
| 71 | `category-images/home-garden__kitchenware.png` | Kitchenware | Home and garden | Utensils |
| 72 | `category-images/home-garden__decor.png` | Lighting and decor | Home and garden | Lamp |
| 73 | `category-images/home-garden__building-materials.png` | Building materials and repair | Home and garden | BrickWall |
| 74 | `category-images/home-garden__doors-windows.png` | Doors and windows | Home and garden | DoorOpen |
| 75 | `category-images/home-garden__plumbing.png` | Plumbing | Home and garden | Droplets |
| 76 | `category-images/home-garden__garden.png` | Garden and outdoor | Home and garden | Flower2 |
| 77 | `category-images/home-garden__generators.png` | Generators and inverters | Home and garden | Zap |
| 78 | `category-images/fashion.png` | Fashion | - | Shirt |
| 79 | `category-images/fashion__womens-clothing.png` | Women's clothing | Fashion | Shirt |
| 80 | `category-images/fashion__mens-clothing.png` | Men's clothing | Fashion | Shirt |
| 81 | `category-images/fashion__childrens-clothing.png` | Children's clothing | Fashion | Baby |
| 82 | `category-images/fashion__shoes.png` | Shoes | Fashion | Footprints |
| 83 | `category-images/fashion__bags-accessories.png` | Bags and accessories | Fashion | ShoppingBag |
| 84 | `category-images/fashion__watches-jewellery.png` | Watches and jewellery | Fashion | Watch |
| 85 | `category-images/fashion__fabrics.png` | Traditional and wax fabrics | Fashion | Scissors |
| 86 | `category-images/fashion__beauty-care.png` | Beauty and personal care | Fashion | Sparkles |
| 87 | `category-images/jobs.png` | Jobs | - | BriefcaseBusiness |
| 88 | `category-images/jobs__vacancies.png` | Vacancies | Jobs | BriefcaseBusiness |
| 89 | `category-images/jobs__resumes.png` | Resumes | Jobs | FileUser |
| 90 | `category-images/jobs__internships.png` | Internships and volunteering | Jobs | GraduationCap |
| 91 | `category-images/jobs__gigs.png` | Day work and gigs | Jobs | Hammer |
| 92 | `category-images/services.png` | Services | - | Hammer |
| 93 | `category-images/services__repair-building.png` | Building and repair | Services | HardHat |
| 94 | `category-images/services__cleaning.png` | Cleaning | Services | SprayCan |
| 95 | `category-images/services__transport-moving.png` | Transport and moving | Services | Truck |
| 96 | `category-images/services__beauty-services.png` | Beauty services | Services | Scissors |
| 97 | `category-images/services__tutoring.png` | Education and tutoring | Services | GraduationCap |
| 98 | `category-images/services__events-catering.png` | Events and catering | Services | PartyPopper |
| 99 | `category-images/services__it-design.png` | IT and design | Services | Code |
| 100 | `category-images/services__legal-accounting.png` | Legal and accounting | Services | Scale |
| 101 | `category-images/services__electronics-repair.png` | Repair of electronics | Services | Wrench |
| 102 | `category-images/services__auto-services.png` | Auto services | Services | Car |
| 103 | `category-images/services__photo-video.png` | Photo and video | Services | Camera |
| 104 | `category-images/services__domestic-help.png` | Domestic help | Services | House |
| 105 | `category-images/services__security-services.png` | Security | Services | ShieldCheck |
| 106 | `category-images/services__health-wellness.png` | Health and wellness | Services | HeartPulse |
