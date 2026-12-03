import type { SessionClient } from '@mungini/session';
import type { ListingDetail } from '@/types/post/post';

export const getListingDetail = async (client: SessionClient, listingId: string, language: string): Promise<ListingDetail> => {
  const result = await client.api.GET('/api/public/listings/{listingId}', {
    params: { path: { listingId }, query: { lang: language } },
  });
  if (!result.data) throw new Error(result.error?.error.code ?? 'POST_LOAD_FAILED');
  return result.data.data;
};

export const revealWhatsapp = async (client: SessionClient, listingId: string): Promise<string | null> => {
  const response = await client.api.POST('/api/guest/listings/{listingId}/contact', { params: { path: { listingId } } });
  return response.data?.data.whatsappNumber ?? null;
};
