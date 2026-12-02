import type { components } from '@mungini/api';

export type Post = components['schemas']['OfferOwnerView'];
export type PostPage = components['schemas']['Envelope_Page_OfferOwnerView']['data'];
export type PostThread = components['schemas']['OfferThreadView'];
export type PostThreadPage = components['schemas']['Envelope_Page_OfferThreadView']['data'];
export type PostThreadMessages = components['schemas']['OfferThreadMessages'];
export type PostMessage = components['schemas']['OfferMessageView'];
export type PostActionResult = components['schemas']['OfferActionView'];
export type PostPhoto = components['schemas']['OfferMediaView'];
export type PostCreateBody = components['schemas']['CreateOfferInput'];
export type PostUpdateBody = components['schemas']['UpdateOfferInput'];
export type KindAvailability = components['schemas']['KindAvailability'];
export type OfferReadiness = components['schemas']['OfferReadiness'];
export type PostPhotoUpload = components['schemas']['AddOfferMediaInput'];
export type PostPhotoUpdate = components['schemas']['UpdateOfferMediaInput'];
export type PostAction = 'submit' | 'pause' | 'resume' | 'renew' | 'remove';
export type PostFilters = { page: number; pageSize: number; status: string; listingType: string; q: string; propertyId?: string };
export type RequestResult<T> = { data: T | null; error: string | null };
