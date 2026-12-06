import type { AdminAssistantCreditsLocale } from '../en/adminAssistantCredits';

export const adminAssistantCredits: AdminAssistantCreditsLocale = {
  title: "Achats de crédits assistant",
  subtitle: 'Les paiements mobile money sont confirmés automatiquement et ajoutent les crédits dès leur règlement.',
  status: 'Statut',
  allStatuses: 'Tous les statuts',
  search: 'Rechercher entreprise, numéro ou référence',
  owner: 'Entreprise',
  provider: 'Opérateur',
  phone: 'Numéro',
  credits: 'Crédits',
  amount: 'Montant',
  reference: 'Référence du paiement',
  requestedOn: 'Demandé le',
  decidedOn: 'Réglé le',
  reason: 'Motif',
  close: 'Fermer',
  empty: 'Aucun achat trouvé.',
  loading: 'Chargement...',
  error: "Une erreur s'est produite. Réessayez.",
  providers: { MPESA: 'M-Pesa', ORANGE: 'Orange Money', AIRTEL: 'Airtel Money' },
  statuses: { PENDING: 'En attente de paiement', COMPLETED: 'Crédits ajoutés', FAILED: 'Échoué', CANCELLED: 'Annulé' },
  reasons: {
    declined: 'Refusé sur le téléphone',
    provider_error: 'Le paiement n’a pas pu être lancé',
    amount_mismatch: 'Montant différent, à vérifier avec l’opérateur',
  },
  errors: {
    AGENT_PURCHASE_NOT_FOUND: 'Cet achat est introuvable.',
    AGENT_PACK_NOT_FOUND: "Ce pack n'existe pas.",
  },
};
