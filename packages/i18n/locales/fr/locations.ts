import type { LocationsLocale } from '../en/locations';

export const locations = {
  city: 'Ville',
  chooseCity: 'Choisir une ville',
  region: 'Zone',
  chooseRegion: 'Choisir une zone',
  searchPlaceholder: 'Rechercher une zone',
  allRegions: 'Toutes les zones',
  noResults: 'Aucune zone trouvée',
  levels: {
    CITY: 'Ville',
    COMMUNE: 'Commune',
    NEIGHBORHOOD: 'Quartier',
  },
  precision: {
    EXACT: 'Position exacte',
    APPROXIMATE: 'Position approximative',
    HIDDEN: 'Position masquée',
  },
  precisionHint: {
    EXACT: 'Les acheteurs voient l’emplacement exact sur la carte.',
    APPROXIMATE: 'Les acheteurs voient le quartier, pas l’emplacement exact.',
    HIDDEN: 'Les acheteurs voient seulement la ville.',
  },
  loadError: 'Les localisations n’ont pas pu être chargées.',
} satisfies LocationsLocale;
