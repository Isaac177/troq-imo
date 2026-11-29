pub struct Template {
    pub key: &'static str,
    pub title_en: &'static str,
    pub body_en: &'static str,
    pub title_fr: &'static str,
    pub body_fr: &'static str,
}

const fn tpl(
    key: &'static str,
    title_en: &'static str,
    body_en: &'static str,
    title_fr: &'static str,
    body_fr: &'static str,
) -> Template {
    Template { key, title_en, body_en, title_fr, body_fr }
}

pub static TEMPLATES: &[Template] = &[
    tpl(
        "stay.reservation_held.owner",
        "Reservation to confirm",
        "{guestName} requested {propertyName}. Please respond.",
        "Réservation à confirmer",
        "{guestName} a demandé {propertyName}. Merci de répondre.",
    ),
    tpl(
        "stay.reservation_accepted.guest",
        "Reservation accepted",
        "Your stay at {propertyName} was accepted.",
        "Réservation acceptée",
        "Votre séjour à {propertyName} a été accepté.",
    ),
    tpl(
        "stay.reservation_cancelled.guest",
        "Reservation cancelled",
        "Your stay at {propertyName} was cancelled.",
        "Réservation annulée",
        "Votre séjour à {propertyName} a été annulé.",
    ),
    tpl(
        "stay.reservation_cancelled.owner",
        "Reservation cancelled",
        "A reservation at {propertyName} was cancelled.",
        "Réservation annulée",
        "Une réservation à {propertyName} a été annulée.",
    ),
    tpl(
        "stay.damage_claimed.guest",
        "Damage claim",
        "A damage claim was filed for your stay at {propertyName}.",
        "Réclamation pour dommages",
        "Une réclamation pour dommages a été déposée pour votre séjour à {propertyName}.",
    ),
    tpl(
        "stay.amendment_proposed.guest",
        "Change proposed",
        "A change to your stay at {propertyName} was proposed.",
        "Modification proposée",
        "Une modification de votre séjour à {propertyName} a été proposée.",
    ),
    tpl(
        "stay.amendment_declined.owner",
        "Change declined",
        "{guestName} declined the change for {propertyName}.",
        "Modification refusée",
        "{guestName} a refusé la modification pour {propertyName}.",
    ),
    tpl(
        "stay.amendment_accepted.owner",
        "Change accepted",
        "{guestName} accepted the change for {propertyName}.",
        "Modification acceptée",
        "{guestName} a accepté la modification pour {propertyName}.",
    ),
    tpl(
        "stay.message.guest",
        "New message from your owner",
        "{propertyName}: {preview}",
        "Nouveau message de votre propriétaire",
        "{propertyName} : {preview}",
    ),
    tpl(
        "stay.message.owner",
        "New message from a guest",
        "{propertyName}: {preview}",
        "Nouveau message d'un voyageur",
        "{propertyName} : {preview}",
    ),
    tpl(
        "stay.review_submitted.owner",
        "New stay review",
        "{propertyName} received a new review.",
        "Nouvel avis de séjour",
        "{propertyName} a reçu un nouvel avis.",
    ),
    tpl(
        "stay.review_replied.guest",
        "Owner replied to your review",
        "The owner of {propertyName} replied to your review.",
        "Le propriétaire a répondu à votre avis",
        "Le propriétaire de {propertyName} a répondu à votre avis.",
    ),
    tpl(
        "stay.special_request_decided.guest",
        "Special request answered",
        "Your request for {propertyName} was {decision}.",
        "Demande spéciale traitée",
        "Votre demande pour {propertyName} a été {decisionFr}.",
    ),
    tpl(
        "stay.property_created.admin",
        "New property",
        "{propertyName} was submitted.",
        "Nouvelle propriété",
        "{propertyName} a été soumise.",
    ),
    tpl(
        "stay.revision_submitted.admin",
        "Property revision",
        "A revision of {propertyName} awaits review.",
        "Révision de propriété",
        "Une révision de {propertyName} attend validation.",
    ),
    tpl(
        "stay.property_suspended.owner",
        "Property suspended",
        "{propertyName} was suspended.",
        "Propriété suspendue",
        "{propertyName} a été suspendue.",
    ),
    tpl(
        "stay.property_reinstated.owner",
        "Property reinstated",
        "{propertyName} is active again.",
        "Propriété réactivée",
        "{propertyName} est de nouveau active.",
    ),
    tpl(
        "stay.case_opened.admin",
        "Case opened",
        "A new stay case needs attention.",
        "Dossier ouvert",
        "Un nouveau dossier de séjour demande votre attention.",
    ),
    tpl(
        "stay.case_opened.owner",
        "Case opened",
        "A case was opened on one of your properties.",
        "Dossier ouvert",
        "Un dossier a été ouvert sur l'une de vos propriétés.",
    ),
    tpl(
        "stay.case_closed.parties",
        "Case closed",
        "A case on your properties was closed.",
        "Dossier clôturé",
        "Un dossier sur vos propriétés a été clôturé.",
    ),
    tpl(
        "stay.transfer_requested.owner",
        "Ownership transfer requested",
        "{fromName} wants to transfer ownership of {ownerName} to you. Sign in to accept or decline.",
        "Transfert de propriété demandé",
        "{fromName} souhaite vous transférer la propriété de {ownerName}. Connectez-vous pour accepter ou refuser.",
    ),
    tpl(
        "stay.transfer_accepted.owner",
        "Ownership transferred",
        "{toName} is now the owner of {ownerName}.",
        "Propriété transférée",
        "{toName} est désormais propriétaire de {ownerName}.",
    ),
    tpl(
        "stay.transfer_cancelled.owner",
        "Ownership transfer cancelled",
        "The ownership transfer for {ownerName} was cancelled.",
        "Transfert de propriété annulé",
        "Le transfert de propriété de {ownerName} a été annulé.",
    ),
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
    ),
];

pub fn find(key: &str) -> Option<&'static Template> {
    TEMPLATES.iter().chain(super::plan_copy::PLAN_TEMPLATES).find(|template| template.key == key)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::notifications::catalog::EVENTS;

    #[test]
    fn every_event_has_copy_in_both_languages() {
        for event in EVENTS {
            let template = find(event.key).expect("copy for event");
            assert!(!template.title_en.is_empty() && !template.title_fr.is_empty());
            assert!(!template.body_en.is_empty() && !template.body_fr.is_empty());
        }
        assert_eq!(TEMPLATES.len() + super::super::plan_copy::PLAN_TEMPLATES.len(), EVENTS.len());
    }

    #[test]
    fn placeholders_match_between_languages() {
        for template in TEMPLATES.iter().chain(super::super::plan_copy::PLAN_TEMPLATES) {
            let en = placeholders(template.body_en);
            let fr = placeholders(template.body_fr).into_iter().map(|name| name.trim_end_matches("Fr").to_string()).collect::<Vec<_>>();
            for name in &en {
                assert!(fr.contains(&name.trim_end_matches("Fr").to_string()), "{}", template.key);
            }
        }
    }

    fn placeholders(text: &str) -> Vec<String> {
        text.split('{').skip(1).filter_map(|rest| rest.split('}').next()).map(str::to_string).collect()
    }
}

pub static REGISTRATION_OTP: Template = tpl(
    "identity.registration_otp",
    "Mungini verification code",
    "Your registration code is {code}.",
    "Code de vérification Mungini",
    "Votre code d'inscription est {code}.",
);


pub static OWNER_INVITATION: Template = tpl(
    "identity.invitation.created",
    "Invitation to join an owner team",
    "{owner} has invited you to join their team on Mungini. Sign in with this email address, or register with it and choose {city} as your home city to view your invitation.",
    "Invitation à rejoindre une équipe",
    "{owner} vous invite à rejoindre son équipe sur Mungini. Connectez-vous avec cette adresse e-mail, ou inscrivez-vous avec celle-ci en choisissant {city} comme ville de résidence pour consulter votre invitation.",
);
