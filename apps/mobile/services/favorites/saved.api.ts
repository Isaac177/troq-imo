import type { SessionClient } from '@mungini/session';
import { listDeviceFavorites } from '@/services/device/device.api';
import { getListingDetail } from '@/services/post/post.api';
import type { ListingDetail } from '@/types/post/post';

export const savedPageSize = 20;

export type SavedPage = {
  posts: ListingDetail[];
  total: number;
  page: number;
};

export const loadSavedPage = async (client: SessionClient, deviceId: string, page: number, language: string): Promise<SavedPage> => {
  const favorites = await listDeviceFavorites(client, deviceId, page, savedPageSize);
  const results = await Promise.allSettled(favorites.items.filter((item) => item.live).map((item) => getListingDetail(client, item.offerId, language)));
  const posts = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
  return { posts, total: favorites.total, page };
};
