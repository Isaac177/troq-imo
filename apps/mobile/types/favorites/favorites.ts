import type { components } from '@mungini/api';

export type Wishlist = components['schemas']['WishlistView'];
export type WishlistItem = components['schemas']['WishlistItem'];
export type WishlistPage = components['schemas']['Envelope_Page_WishlistView']['data'];
export type WishlistItemPage = components['schemas']['Envelope_Page_WishlistItem']['data'];

export type SavedItemRowModel = {
  propertyId: string;
  name: string;
  meta: string;
  last: boolean;
  removing: boolean;
  removeLabel: string;
  onRemove: () => void;
};

export type SavedPaginationModel = {
  page: number;
  pageLabel: string;
  previousLabel: string;
  nextLabel: string;
  canPrevious: boolean;
  canNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
};
