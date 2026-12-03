const exact: Record<string, string> = {
  area_m2: 'Ruler', plot_area_m2: 'Maximize', bedrooms: 'BedDouble', beds: 'Bed', bathrooms: 'Bath', rooms: 'DoorOpen', floor: 'Building',
  total_floors: 'Building2', year: 'CalendarDays', year_built: 'CalendarDays', mileage_km: 'Gauge', fuel: 'Fuel', gearbox: 'Cog',
  colour: 'Palette', brand: 'Tag', make: 'Car', model: 'Car', model_name: 'Tag', condition: 'BadgeCheck', warranty_months: 'ShieldCheck',
  parking_spaces: 'CircleParking', furnished_state: 'Sofa', has_fence: 'Fence', fenced_plot: 'Fence', has_guard: 'ShieldCheck',
  has_camera: 'Cctv', water_supply: 'Droplets', electricity_supply: 'Zap', three_phase_power: 'Zap', inverter: 'Zap', solar: 'SunMedium',
  max_guests: 'Users', capacity_guests: 'Users', capacity: 'Users', seats: 'Users', doors: 'DoorClosed', body_type: 'Car',
  drive: 'CarFront', steering_side: 'CarFront', power_hp: 'Zap', power_kva: 'Zap', power_w: 'Zap', engine_cc: 'Cog',
  languages: 'Languages', salary: 'Wallet', expected_salary: 'Wallet', contract_type: 'Briefcase', job_title: 'Briefcase',
  experience_years: 'Briefcase', employer_name: 'Building2', work_location_type: 'MapPin', service_area: 'MapPin',
  delivery: 'Truck', delivery_radius_km: 'Truck', with_driver: 'UserRound', ram_gb: 'Cpu', storage_gb: 'Cpu', processor: 'Cpu',
  screen_inch: 'Monitor', os: 'Smartphone', size: 'Ruler', weight_kg: 'Scale', weight_g: 'Scale', material: 'Layers', fabric_type: 'Shirt',
  gender: 'Users', age_range: 'Users', smoking_policy: 'Lock', pets_policy: 'Heart', breakfast_included: 'Utensils',
  check_in_from: 'Clock', check_in_until: 'Clock', check_out_by: 'Clock', min_nights: 'Calendar', available_from: 'Calendar',
  event_date: 'Calendar', registration_status: 'FileUser', document_type: 'FileUser', title_holder: 'FileUser', quantity: 'Package',
};

const keywords: [string, string][] = [
  ['parking', 'CircleParking'], ['security', 'ShieldCheck'], ['guard', 'ShieldCheck'], ['cctv', 'Cctv'], ['camera', 'Cctv'],
  ['water', 'Droplets'], ['solar', 'SunMedium'], ['electric', 'Zap'], ['power', 'Zap'], ['wifi', 'Wifi'], ['internet', 'Wifi'],
  ['garden', 'Flower2'], ['fence', 'Fence'], ['gate', 'DoorClosed'], ['furnish', 'Sofa'], ['kitchen', 'CookingPot'], ['bath', 'Bath'],
  ['bed', 'BedDouble'], ['air', 'Fan'], ['view', 'Mountain'], ['lake', 'Mountain'], ['road', 'Route'], ['fire', 'Flame'],
  ['delivery', 'Truck'], ['driver', 'UserRound'], ['date', 'Calendar'], ['year', 'CalendarDays'], ['price', 'Wallet'],
  ['phone', 'Phone'], ['contact', 'Phone'], ['language', 'Languages'], ['size', 'Ruler'], ['area', 'Ruler'], ['weight', 'Scale'],
];

export const attributeIcon = (key: string): string | null => {
  if (exact[key] !== undefined) return exact[key];
  const found = keywords.find(([word]) => key.includes(word));
  return found === undefined ? null : found[1];
};
