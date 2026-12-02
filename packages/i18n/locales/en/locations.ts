export const locations = {
  city: 'City',
  chooseCity: 'Choose a city',
  region: 'Area',
  chooseRegion: 'Choose an area',
  searchPlaceholder: 'Search an area',
  allRegions: 'All areas',
  noResults: 'No area found',
  levels: {
    CITY: 'City',
    COMMUNE: 'Commune',
    NEIGHBORHOOD: 'Neighbourhood',
  },
  precision: {
    EXACT: 'Exact location',
    APPROXIMATE: 'Approximate location',
    HIDDEN: 'Hidden location',
  },
  precisionHint: {
    EXACT: 'Buyers see the exact spot on the map.',
    APPROXIMATE: 'Buyers see the neighbourhood, not the exact spot.',
    HIDDEN: 'Buyers only see the city.',
  },
  loadError: 'Locations could not be loaded.',
};

export type LocationsLocale = typeof locations;
