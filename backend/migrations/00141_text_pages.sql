CREATE TABLE text_pages (
    slug text PRIMARY KEY CHECK (slug IN ('privacy', 'terms')),
    position integer NOT NULL DEFAULT 0,
    title_en text NOT NULL,
    title_fr text NOT NULL,
    body_en text NOT NULL,
    body_fr text NOT NULL,
    updated_by text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO text_pages (slug, position, title_en, title_fr, body_en, body_fr) VALUES
('terms', 10, 'Terms of use', 'Conditions d''utilisation',
$en$These terms govern your use of Mungini, the property listing marketplace operated in the Democratic Republic of the Congo. By creating an account or using the app or website, you accept them.

## 1. Who can use Mungini

You must be at least 18 years old and able to enter a binding agreement. You are responsible for the accuracy of the information you give and for keeping your sign-in details private.

## 2. Listings and owners

Anyone with an account can publish listings. Every listing must describe a real property or offer that you are entitled to advertise. Photos, prices, addresses and contact details must be accurate and up to date.

- Prices are shown in Congolese francs (CDF).
- Listings may be reviewed by our team before and after publication.
- We may remove or refuse a listing that is misleading, duplicated, unlawful or breaks these terms.

## 3. Conduct

You agree not to post false or offensive content, impersonate others, collect other users' data, send spam, or try to bypass security or payment rules. We may suspend accounts that do.

## 4. Messages and meetings

Conversations between users take place inside Mungini. Agreements, visits, payments and any deal made between users are between those users. Mungini is a marketplace and is not a party to them. Take normal precautions: visit the property, verify documents and avoid paying in advance without proof.

## 5. Plans and fees

Some features, such as extra listings or the assistant, may require a paid plan or credits. Prices and limits are shown before you pay. Fees already paid are refunded only where the law requires it or where we state it.

## 6. Content you publish

You keep ownership of what you publish. You give Mungini a licence to host, display, resize and promote it inside the service so that it can work as intended.

## 7. Liability

Mungini is provided as is. To the extent allowed by law, we are not liable for losses caused by listings, other users, or interruptions of the service.

## 8. Changes and contact

We may update these terms. When changes matter, we will tell you in the app. Continuing to use Mungini means you accept the updated terms. Questions can be sent to support@mungini.com.$en$,
$fr$Ces conditions régissent votre utilisation de Mungini, la plateforme d'annonces immobilières exploitée en République démocratique du Congo. En créant un compte ou en utilisant l'application ou le site, vous les acceptez.

## 1. Qui peut utiliser Mungini

Vous devez avoir au moins 18 ans et être en mesure de conclure un engagement contraignant. Vous êtes responsable de l'exactitude des informations que vous fournissez et de la confidentialité de vos identifiants.

## 2. Annonces et propriétaires

Toute personne disposant d'un compte peut publier des annonces. Chaque annonce doit décrire un bien ou une offre réels que vous avez le droit de proposer. Les photos, prix, adresses et coordonnées doivent être exacts et à jour.

- Les prix sont affichés en francs congolais (CDF).
- Les annonces peuvent être examinées par notre équipe avant et après publication.
- Nous pouvons retirer ou refuser une annonce trompeuse, en double, illégale ou contraire à ces conditions.

## 3. Comportement

Vous vous engagez à ne pas publier de contenu faux ou offensant, à ne pas usurper l'identité d'autrui, à ne pas collecter les données d'autres utilisateurs, à ne pas envoyer de spam et à ne pas contourner les règles de sécurité ou de paiement. Nous pouvons suspendre les comptes qui le font.

## 4. Messages et visites

Les conversations entre utilisateurs ont lieu dans Mungini. Les accords, visites, paiements et toute transaction conclue entre utilisateurs les concernent seuls. Mungini est une place de marché et n'est pas partie à ces accords. Prenez les précautions habituelles : visitez le bien, vérifiez les documents et évitez de payer d'avance sans preuve.

## 5. Formules et frais

Certaines fonctions, comme des annonces supplémentaires ou l'assistant, peuvent nécessiter une formule payante ou des crédits. Les prix et limites sont affichés avant le paiement. Les sommes déjà payées ne sont remboursées que si la loi l'exige ou si nous l'indiquons.

## 6. Contenu que vous publiez

Vous conservez la propriété de ce que vous publiez. Vous accordez à Mungini une licence pour l'héberger, l'afficher, le redimensionner et le promouvoir dans le service afin qu'il fonctionne comme prévu.

## 7. Responsabilité

Mungini est fourni tel quel. Dans la mesure permise par la loi, nous ne sommes pas responsables des pertes causées par les annonces, les autres utilisateurs ou les interruptions du service.

## 8. Modifications et contact

Nous pouvons mettre à jour ces conditions. Lorsque les changements sont importants, nous vous en informerons dans l'application. Continuer à utiliser Mungini signifie que vous acceptez les conditions mises à jour. Vos questions peuvent être envoyées à support@mungini.com.$fr$),
('privacy', 20, 'Privacy policy', 'Politique de confidentialité',
$en$This policy explains what personal data Mungini collects, why, and the choices you have.

## 1. Data we collect

- Account data: name, email address, phone number and profile photo.
- Listing data: the descriptions, photos, prices and locations you publish.
- Messages you send to other users and to our support team.
- Device data: device type, language, app version and push notification token.
- Usage data: pages and listings viewed, searches and actions, used to improve the service.

## 2. How we use it

We use your data to run your account, show and rank listings, let users contact each other, send sign-in codes and notifications, prevent fraud and abuse, and improve Mungini. If you use the assistant, the text and photos you submit to it are processed to produce suggestions.

## 3. What others can see

Your listings are public. Your phone number and email are shown to other users only where you choose to share them or where a conversation requires it. We do not sell your personal data.

## 4. Sharing with providers

We share data only with providers that help us operate the service, such as email and message delivery, file storage, push notifications and hosting. They may process it only on our instructions.

## 5. Retention

We keep your data while your account is active and as long as needed for legal, security and dispute purposes. Removed listings and closed accounts are deleted or anonymised after the retention period.

## 6. Your choices

You can view and correct your profile in the app, change your notification settings, and ask us to delete your account and data. Write to privacy@mungini.com and we will answer within a reasonable time.

## 7. Security

We protect data with encrypted connections, access controls and regular backups. No system is perfectly secure, so please keep your sign-in details private.

## 8. Changes

We may update this policy. Important changes will be announced in the app.$en$,
$fr$Cette politique explique quelles données personnelles Mungini collecte, pourquoi, et quels choix vous avez.

## 1. Données collectées

- Données de compte : nom, adresse e-mail, numéro de téléphone et photo de profil.
- Données d'annonce : les descriptions, photos, prix et lieux que vous publiez.
- Les messages que vous envoyez aux autres utilisateurs et à notre équipe d'assistance.
- Données d'appareil : type d'appareil, langue, version de l'application et jeton de notification.
- Données d'usage : pages et annonces consultées, recherches et actions, utilisées pour améliorer le service.

## 2. Utilisation

Nous utilisons vos données pour gérer votre compte, afficher et classer les annonces, permettre aux utilisateurs de se contacter, envoyer des codes de connexion et des notifications, prévenir la fraude et les abus, et améliorer Mungini. Si vous utilisez l'assistant, le texte et les photos que vous lui soumettez sont traités pour produire des suggestions.

## 3. Ce que les autres voient

Vos annonces sont publiques. Votre numéro de téléphone et votre e-mail ne sont montrés aux autres utilisateurs que si vous choisissez de les partager ou si une conversation l'exige. Nous ne vendons pas vos données personnelles.

## 4. Partage avec des prestataires

Nous ne partageons des données qu'avec des prestataires qui nous aident à exploiter le service, comme l'envoi d'e-mails et de messages, le stockage de fichiers, les notifications et l'hébergement. Ils ne peuvent les traiter que sur nos instructions.

## 5. Conservation

Nous conservons vos données tant que votre compte est actif et aussi longtemps que nécessaire pour des raisons légales, de sécurité et de litiges. Les annonces retirées et les comptes fermés sont supprimés ou anonymisés après la durée de conservation.

## 6. Vos choix

Vous pouvez consulter et corriger votre profil dans l'application, modifier vos réglages de notification et nous demander de supprimer votre compte et vos données. Écrivez à privacy@mungini.com et nous répondrons dans un délai raisonnable.

## 7. Sécurité

Nous protégeons les données par des connexions chiffrées, des contrôles d'accès et des sauvegardes régulières. Aucun système n'est parfaitement sûr, merci donc de garder vos identifiants confidentiels.

## 8. Modifications

Nous pouvons mettre à jour cette politique. Les changements importants seront annoncés dans l'application.$fr$);
