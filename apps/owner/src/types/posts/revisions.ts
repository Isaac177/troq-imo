import type { components } from '@mungini/api';

export type RevisionSummary = components['schemas']['OfferRevisionSummaryView'];
export type Revision = components['schemas']['OfferRevisionView'];
export type RevisionPhoto = components['schemas']['OfferRevisionPhotoView'];
export type RevisionPage = components['schemas']['Envelope_Page_OfferRevisionSummaryView']['data'];
export type RevisionUpdateBody = components['schemas']['UpdateOfferRevisionInput'];
export type RevisionCreateBody = components['schemas']['CreateOfferRevisionInput'];
export type RevisionMediaUpload = components['schemas']['RevisionMediaInput'];
export type RevisionMediaUpdate = components['schemas']['UpdateRevisionMediaInput'];
export type RevisionMediaFromProperty = components['schemas']['RevisionMediaFromPropertyInput'];
export type RevisionDecisionBody = components['schemas']['OfferRevisionDecisionInput'];
