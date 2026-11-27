import type { SessionClient } from '@mungini/session';
import type { Wishlist, WishlistItemPage, WishlistPage } from '@/types/favorites/favorites';

export const favoritesPageSize = 10;

export const listWishlists = async (client: SessionClient, page: number): Promise<WishlistPage> => {
  const result = await client.api.GET('/api/guest/wishlists', {
    params: { query: { page, pageSize: favoritesPageSize } },
  });
  if (!result.data) throw new Error('WISHLISTS_LOAD_FAILED');
  return result.data.data;
};

export const createWishlist = async (client: SessionClient, name: string): Promise<Wishlist> => {
  const result = await client.api.POST('/api/guest/wishlists', {
    body: { name, visibility: 'PRIVATE' },
  });
  if (!result.data) throw new Error(result.error?.error.code ?? 'WISHLIST_CREATE_FAILED');
  return result.data.data;
};

export const listWishlistItems = async (
  client: SessionClient,
  wishlistId: string,
  page: number,
  locale: string,
): Promise<WishlistItemPage> => {
  const result = await client.api.GET('/api/guest/wishlists/{wishlistId}/items', {
    params: { path: { wishlistId }, query: { page, pageSize: favoritesPageSize, locale } },
  });
  if (!result.data) throw new Error(result.error?.error.code ?? 'WISHLIST_ITEMS_LOAD_FAILED');
  return result.data.data;
};

export const removeWishlistItem = async (
  client: SessionClient,
  wishlistId: string,
  propertyId: string,
): Promise<void> => {
  const result = await client.api.DELETE('/api/guest/wishlists/{wishlistId}/items/{propertyId}', {
    params: { path: { wishlistId, propertyId } },
  });
  if (!result.data) throw new Error(result.error?.error.code ?? 'WISHLIST_REMOVE_FAILED');
};
