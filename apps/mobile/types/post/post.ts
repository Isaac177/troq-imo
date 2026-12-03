import type { components } from '@mungini/api';

export type ListingDetail = components['schemas']['PublicListingDetail'];

export type PostFact = { key: string; label: string; value: string; icon: string | null };

export type PostPhoto = { id: string; url: string; alt: string };

export type PostGroupItem = { code: string; label: string; value: string | null; chips: string[]; icon: string | null };

export type PostGroup = { name: string; items: PostGroupItem[] };

export type PostCopy = {
  perMonth: string;
  priceOnRequest: string;
  postedAgo: (value: string) => string;
};

export type PostView = {
  id: string;
  title: string;
  kind: string;
  price: string;
  place: string;
  locationName: string;
  description: string;
  posted: string;
  recordNumber: string;
  contactMask: string | null;
  addressHidden: boolean;
  phoneHidden: boolean;
  sellerId: string;
  sellerName: string;
  sellerSince: string;
  latitude: number | null;
  longitude: number | null;
  photos: PostPhoto[];
  facts: PostFact[];
  groups: PostGroup[];
  shareUrl: string;
};
