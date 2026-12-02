import type { ModerationFlagsLocale } from '../en/moderationFlags';

export const moderationFlags = {
  BANNED_WORD: 'Contient un mot interdit',
  CONTACT_PHONE: 'Numéro de téléphone dans le texte',
  CONTACT_LINK: 'Lien ou contact dans le texte',
  DUPLICATE_SAME_OWNER: 'Doublon d’une autre annonce du même vendeur',
  DUPLICATE_OTHER_OWNER: 'Doublon d’une annonce d’un autre vendeur',
  DUPLICATE_IMAGE: 'Photo déjà utilisée dans une autre annonce',
  DUPLICATE_VIN: 'Numéro de châssis déjà publié',
  DUPLICATE_IMEI: 'IMEI déjà publié',
  DUPLICATE_COORDINATES: 'Même emplacement qu’une autre annonce',
  PRICE_LOW: 'Prix très inférieur à la fourchette habituelle',
  PRICE_HIGH: 'Prix très supérieur à la fourchette habituelle',
  VELOCITY_CATEGORY: 'Trop d’annonces dans cette catégorie',
  VELOCITY_DAILY: 'Trop d’annonces aujourd’hui',
  VELOCITY_NEW_ACCOUNT: 'Compte récent avec un rythme de publication élevé',
  VERIFICATION_REQUIRED: 'Vérification du vendeur requise',
  TICKET_ABOVE_FACE_VALUE: 'Prix du billet supérieur à sa valeur faciale',
  TICKET_FACE_VALUE_MISSING: 'Valeur faciale du billet manquante',
  SELLER_STRIKES: 'Le vendeur a des avertissements actifs',
  SELLER_LIMITED: 'Le compte du vendeur est limité',
} satisfies ModerationFlagsLocale;
