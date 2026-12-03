import type { SessionClient } from '@mungini/session';
import type { ListingPage } from '@/types/home/home';
import type { FollowState, SellerProfile } from '@/types/sellers/sellers';

export const sellerPageSize = 20;

export const getSellerProfile = async (client: SessionClient, ownerId: string): Promise<SellerProfile> => {
  const result = await client.api.GET('/api/public/sellers/{ownerId}', { params: { path: { ownerId } } });
  if (!result.data) throw new Error('SELLER_LOAD_FAILED');
  return result.data.data;
};

export const listSellerListings = async (client: SessionClient, ownerId: string, page: number, language: string): Promise<ListingPage> => {
  const result = await client.api.GET('/api/public/listings', { params: { query: { seller: ownerId, page, pageSize: sellerPageSize, lang: language } } });
  if (!result.data) throw new Error('SELLER_LISTINGS_FAILED');
  return result.data.data;
};

export const getFollow = async (client: SessionClient, ownerId: string): Promise<FollowState | null> => {
  const result = await client.api.GET('/api/guest/sellers/{ownerId}/follow', { params: { path: { ownerId } } });
  return result.data?.data ?? null;
};

export const setFollow = async (client: SessionClient, ownerId: string, follow: boolean): Promise<FollowState | null> => {
  const init = { params: { path: { ownerId } } };
  const result = follow ? await client.api.PUT('/api/guest/sellers/{ownerId}/follow', init) : await client.api.DELETE('/api/guest/sellers/{ownerId}/follow', init);
  return result.data?.data ?? null;
};
