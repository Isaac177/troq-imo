import type { ListingFormLocale } from '../en/listingForm';

export const listingForm = {
  steps: {
    category: 'Catégorie',
    details: 'Détails',
    price: 'Prix',
    photos: 'Photos',
    location: 'Localisation',
    contact: 'Contact',
    review: 'Vérification',
  },
  fields: {
    listingType: 'Type d’annonce',
    sellerType: 'Type de vendeur',
    title: 'Titre',
    description: 'Description',
    photos: 'Photos',
    region: 'Zone',
  },
  sellerTypes: {
    INDIVIDUAL: 'Particulier',
    BUSINESS: 'Professionnel',
  },
  groups: {
    other: 'Autres informations',
  },
  photosHint: 'Ajoutez entre {{min}} et {{max}} photos.',
  next: 'Suivant',
  back: 'Retour',
  saveDraft: 'Enregistrer le brouillon',
  publish: 'Publier',
  draftSaved: 'Brouillon enregistré',
  draftFailed: 'Le brouillon n’a pas pu être enregistré. Vérifiez votre connexion.',
  requiredOnPublish: 'Obligatoire pour publier',
  missingRequired_one: '{{count}} champ obligatoire est manquant.',
  missingRequired_other: '{{count}} champs obligatoires sont manquants.',
  schemaLoading: 'Chargement du formulaire',
  schemaError: 'Le formulaire de cette catégorie n’a pas pu être chargé.',
  retry: 'Réessayer',
  chooseCategoryFirst: 'Choisissez une catégorie pour voir les champs.',
  reviewTitle: 'Vérifiez votre annonce avant de la publier',
  empty: 'Non renseigné',
} satisfies ListingFormLocale;
