use super::copy::{tpl, Template};

pub static APPLICATION_TEMPLATES: &[Template] = &[
    tpl(
        "application.submitted.owner",
        "New application",
        "{applicantName} applied for {listingTitle}.",
        "Nouvelle candidature",
        "{applicantName} a postulé pour {listingTitleFr}.",
    ),
    tpl(
        "application.reminder.owner",
        "Application waiting for a reply",
        "The application of {applicantName} for {listingTitle} has not been opened yet.",
        "Candidature en attente de réponse",
        "La candidature de {applicantName} pour {listingTitleFr} n'a pas encore été consultée.",
    ),
    tpl(
        "application.status.candidate",
        "Application update",
        "Your application for {listingTitle} is now: {statusLabel}.",
        "Mise à jour de candidature",
        "Votre candidature pour {listingTitleFr} est maintenant : {statusLabelFr}.",
    ),
];
