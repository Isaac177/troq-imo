use super::copy::Template;

pub static PLAN_TEMPLATES: &[Template] = &[
    Template {
        key: "plan.payment_requested.admin",
        title_en: "Plan payment to review",
        body_en: "{ownerName} requested the {planName} plan. Check the transfer.",
        title_fr: "Paiement de forfait à vérifier",
        body_fr: "{ownerName} a demandé le forfait {planNameFr}. Vérifiez le transfert.",
    },
    Template {
        key: "plan.payment_approved.owner",
        title_en: "Plan activated",
        body_en: "Your {planName} plan is active. You can publish more posts.",
        title_fr: "Forfait activé",
        body_fr: "Votre forfait {planNameFr} est actif. Vous pouvez publier plus d'annonces.",
    },
    Template {
        key: "plan.payment_rejected.owner",
        title_en: "Plan payment rejected",
        body_en: "Your payment for the {planName} plan was not accepted. Open the app to see the reason.",
        title_fr: "Paiement de forfait refusé",
        body_fr: "Votre paiement pour le forfait {planNameFr} n'a pas été accepté. Ouvrez l'application pour voir la raison.",
    },
    Template {
        key: "plan.subscription_expiring.owner",
        title_en: "Plan ending soon",
        body_en: "Your {planName} plan ends within 7 days. Renew it to keep your extra posts.",
        title_fr: "Forfait bientôt terminé",
        body_fr: "Votre forfait {planNameFr} se termine dans moins de 7 jours. Renouvelez-le pour garder vos annonces supplémentaires.",
    },
    Template {
        key: "plan.subscription_expired.owner",
        title_en: "Plan expired",
        body_en: "Your {planName} plan has ended. You are back on the free plan.",
        title_fr: "Forfait expiré",
        body_fr: "Votre forfait {planNameFr} est terminé. Vous êtes revenu au forfait gratuit.",
    },
    Template {
        key: "plan.credit_purchase_completed.owner",
        title_en: "Assistant credits added",
        body_en: "{creditsText} credits were added to your balance after your {amountText} payment.",
        title_fr: "Crédits assistant ajoutés",
        body_fr: "{creditsText} crédits ont été ajoutés à votre solde après votre paiement de {amountText}.",
    },
    Template {
        key: "plan.credit_purchase_failed.owner",
        title_en: "Credit purchase not confirmed",
        body_en: "Your payment for {creditsText} assistant credits was not confirmed. Open the app to see the reason.",
        title_fr: "Achat de crédits non confirmé",
        body_fr: "Votre paiement pour {creditsText} crédits assistant n'a pas été confirmé. Ouvrez l'application pour voir la raison.",
    },
];
