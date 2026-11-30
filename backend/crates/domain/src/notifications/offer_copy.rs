use super::copy::{tpl, Template};

pub static OFFER_TEMPLATES: &[Template] = &[
    tpl(
        "offer.submitted.admin",
        "New post to review",
        "{offerTitle} was submitted for review.",
        "Nouvelle annonce à valider",
        "{offerTitleFr} a été soumise pour validation.",
    ),
    tpl(
        "offer.approved.owner",
        "Post approved",
        "Your post {offerTitle} is live.",
        "Annonce approuvée",
        "Votre annonce {offerTitleFr} est en ligne.",
    ),
    tpl(
        "offer.rejected.owner",
        "Post rejected",
        "Your post {offerTitle} was rejected. Open the app to see the reason.",
        "Annonce refusée",
        "Votre annonce {offerTitleFr} a été refusée. Ouvrez l'application pour voir la raison.",
    ),
    tpl(
        "offer.changes_requested.owner",
        "Changes requested",
        "Your post {offerTitle} needs changes before it can go live.",
        "Modifications demandées",
        "Votre annonce {offerTitleFr} doit être modifiée avant publication.",
    ),
    tpl(
        "offer.revision_submitted.admin",
        "Live post revision to review",
        "{offerTitle} was edited and the changes are waiting for review. The live post is unchanged.",
        "Révision d'annonce à valider",
        "{offerTitleFr} a été modifiée et les changements attendent une revue. L'annonce en ligne reste inchangée.",
    ),
    tpl(
        "offer.revision_approved.owner",
        "Revision approved",
        "Your changes to {offerTitle} are now live.",
        "Révision approuvée",
        "Vos modifications de {offerTitleFr} sont maintenant en ligne.",
    ),
    tpl(
        "offer.revision_rejected.owner",
        "Revision rejected",
        "Your changes to {offerTitle} were rejected. The live post is unchanged; open the app to see the reason.",
        "Révision refusée",
        "Vos modifications de {offerTitleFr} ont été refusées. L'annonce en ligne reste inchangée ; ouvrez l'application pour voir la raison.",
    ),
    tpl(
        "offer.message.owner",
        "New message about your post",
        "{offerTitle}: {preview}",
        "Nouveau message sur votre annonce",
        "{offerTitleFr} : {preview}",
    ),
    tpl(
        "offer.message.buyer",
        "New reply from the owner",
        "{offerTitle}: {preview}",
        "Nouvelle réponse du propriétaire",
        "{offerTitleFr} : {preview}",
    ),
    tpl(
        "offer.expiring.owner",
        "Your post expires soon",
        "Your post {offerTitle} expires in a few days. Renew it to keep receiving contacts.",
        "Votre annonce expire bientôt",
        "Votre annonce {offerTitleFr} expire dans quelques jours. Renouvelez-la pour continuer à recevoir des contacts.",
    ),
    tpl(
        "offer.expired.owner",
        "Your post has expired",
        "Your post {offerTitle} has expired. Renew it to publish it again.",
        "Votre annonce a expiré",
        "Votre annonce {offerTitleFr} a expiré. Renouvelez-la pour la publier à nouveau.",
    ),
    tpl(
        "offer.report.admin",
        "Post reported",
        "{offerTitle} was reported. Review the report.",
        "Annonce signalée",
        "{offerTitleFr} a été signalée. Examinez le signalement.",
    )
];
