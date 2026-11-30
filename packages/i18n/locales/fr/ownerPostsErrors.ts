import type { ownerPostsErrors as EnglishErrors } from '../en/ownerPostsErrors';

export const ownerPostsErrors: typeof EnglishErrors = {
  OFFER_PROPERTY_TYPE_UNKNOWN: 'Ce type de bien n’existe pas.',
  OFFER_NEIGHBORHOOD_REQUIRED: 'Indiquez le quartier de l’annonce.',
  OFFER_POST_INCOMPLETE: 'Complétez d’abord l’annonce : {{missing}}',
  OFFER_STANDALONE_REVISION_UNSUPPORTED: 'L’emplacement et les caractéristiques d’une annonce en ligne sans bien ne peuvent pas être modifiés. Mettez d’abord l’annonce en pause.',
  OFFER_PROPERTY_FEATURES_INHERITED: 'Cette annonce utilise les informations de son bien. Modifiez-les sur le bien.',
};
