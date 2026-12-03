import type { components } from '@mungini/api';

export type HostPost = components['schemas']['OfferOwnerView'];
export type HostPostPage = components['schemas']['Envelope_Page_OfferOwnerView']['data'];
export type HostPostActionResult = components['schemas']['OfferActionView'];
export type HostPhoto = components['schemas']['OfferMediaView'];
export type HostPostCreateBody = components['schemas']['CreateOfferInput'];
export type HostPostUpdateBody = components['schemas']['UpdateOfferInput'];
export type HostReadiness = components['schemas']['OfferReadiness'];
export type HostPhotoUpload = components['schemas']['AddOfferMediaInput'];
export type HostPhotoUpdate = components['schemas']['UpdateOfferMediaInput'];
export type HostPostAction = 'submit' | 'pause' | 'resume' | 'renew' | 'remove';
export type HostPostFilters = { page: number; pageSize: number; status?: string; listingType?: string; q?: string };
export type HostResult<T> = { data: T | null; error: string | null };

export type HostPhotoItem = { id: string; position: number; isCover: boolean; url: string | null; cardUrl: string | null; fileName: string };
export type HostPhotoTarget = { listingId: string; version: number; revisionId?: string };
