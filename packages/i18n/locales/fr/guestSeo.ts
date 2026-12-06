import type { GuestSeoLocale } from '../en/guestSeo';

export const guestSeo = {
  siteTitle: 'Mungini | Trouvez, louez et achetez dans votre ville',
  siteDescription: 'Mungini est la place de marché pour trouver, louer et acheter des biens immobiliers, des véhicules et plus à Goma et Kinshasa. Parcourez des annonces et contactez directement les vendeurs.',
  titleTemplate: '%s | Mungini',
  keywords: 'Mungini, petites annonces, location immobilière, vente immobilière, maisons, appartements, véhicules, Goma, Kinshasa, RDC',
  cities: {
    GOMA: 'Goma',
    KIN: 'Kinshasa',
  },
  home: {
    title: 'Mungini | Annonces à {{city}}',
    description: 'Parcourez les dernières annonces à {{city}} : biens à louer ou à acheter, véhicules et plus, publiés par des vendeurs locaux sur Mungini.',
  },
  posts: {
    title: 'Toutes les annonces à {{city}}',
    description: 'Recherchez toutes les annonces publiées à {{city}} sur Mungini : filtrez par catégorie, prix et quartier.',
  },
  category: {
    title: '{{name}} à {{city}}',
    description: 'Parcourez les annonces {{name}} à {{city}} sur Mungini. Comparez prix, photos et quartiers, puis contactez le vendeur.',
  },
  post: {
    fallbackDescription: '{{title}} à {{city}}. Photos, prix et détails sur Mungini.',
    priceFrom: 'Prix : {{price}}',
  },
  seller: {
    title: '{{name}}, vendeur sur Mungini',
    description: 'Découvrez les {{count}} annonces en ligne de {{name}} à {{city}} sur Mungini.',
  },
  stay: {
    title: '{{name}}',
    description: 'Réservez {{name}} à {{city}} sur Mungini.',
  },
  pages: {
    account: 'Mon compte',
    favorites: 'Mes favoris',
    messages: 'Messages',
    notifications: 'Notifications',
    post: 'Publier une annonce',
    trips: 'Mes séjours',
    login: 'Connexion',
    register: 'Créer un compte',
    stays: 'Séjour',
    privacy: 'Politique de confidentialité',
    terms: 'Conditions d’utilisation',
    privacyDescription: 'Comment Mungini collecte, utilise et protège vos données personnelles.',
    termsDescription: 'Les conditions qui s’appliquent lorsque vous utilisez Mungini pour parcourir, publier ou contacter des vendeurs.',
  },
  banner: {
    title: 'Ouvrir Mungini dans l’application',
    description: 'Navigation plus rapide, messages et alertes.',
    open: 'Ouvrir',
    dismiss: 'Pas maintenant',
    install: 'Obtenir l’application',
  },
  organization: {
    description: 'Place de marché pour l’immobilier, les véhicules et plus à Goma et Kinshasa.',
  },
} satisfies GuestSeoLocale;
