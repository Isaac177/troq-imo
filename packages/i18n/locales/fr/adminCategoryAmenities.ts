import type { AdminCategoryAmenitiesLocale } from '../en/adminCategoryAmenities';

export const adminCategoryAmenities = {
  title: 'Équipements proposés',
  subtitle: 'Choisissez les équipements que les propriétaires peuvent sélectionner dans cette catégorie. Les sous-catégories utilisent la même liste sauf si elles définissent la leur.',
  mode: {
    own: 'Seuls les équipements cochés ci-dessous sont proposés.',
    inherited: 'Rien n’est coché ici, cette catégorie utilise donc les {{count}} équipements de sa catégorie parente.',
    all: 'Rien n’est coché ici, donc tous les équipements actifs sont proposés.',
  },
  selectedCount_one: '{{count}} choisi',
  selectedCount_other: '{{count}} choisis',
  selectGroup: 'Sélectionner tout le groupe',
  clear: 'Tout effacer',
  save: 'Enregistrer',
  saved: 'Équipements enregistrés',
  loading: 'Chargement des équipements',
  errors: {
    generic: 'Une erreur est survenue. Réessayez.',
    FORBIDDEN: 'Vous n’avez pas la permission de faire cela.',
    PERMISSION_MISSING: 'Vous n’avez pas la permission de faire cela.',
    CATEGORY_NOT_FOUND: 'Cette catégorie n’existe plus.',
    CATEGORY_AMENITY_UNKNOWN: 'Un des équipements choisis n’est plus disponible. Rechargez et réessayez.',
  },
} satisfies AdminCategoryAmenitiesLocale;
