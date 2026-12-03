import type { components } from '@mungini/api';

export type HostRevision = components['schemas']['OfferRevisionView'];
export type HostRevisionPhoto = components['schemas']['OfferRevisionPhotoView'];
export type HostRevisionPage = components['schemas']['Envelope_Page_OfferRevisionSummaryView']['data'];
export type HostRevisionUpdateBody = components['schemas']['UpdateOfferRevisionInput'];
