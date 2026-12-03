import type { SessionClient } from '@mungini/session';
import { listDeviceFavorites, listDeviceViews } from '@/services/device/device.api';
import { getListingDetail } from '@/services/post/post.api';
import type { DevicePostSource } from '@/types/device/device';
import type { ListingDetail } from '@/types/post/post';

export const devicePostsPageSize = 20;

export type DevicePostsPage = {
  posts: ListingDetail[];
  total: number;
  page: number;
};

const listings = { favorites: listDeviceFavorites, views: listDeviceViews } as const;

export const loadDevicePosts = async (client: SessionClient, deviceId: string, page: number, language: string, source: DevicePostSource): Promise<DevicePostsPage> => {
  const refs = await listings[source](client, deviceId, page, devicePostsPageSize);
  const results = await Promise.allSettled(refs.items.filter((item) => item.live).map((item) => getListingDetail(client, item.offerId, language)));
  const posts = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
  return { posts, total: refs.total, page };
};
