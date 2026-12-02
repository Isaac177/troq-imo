import type { SessionClient } from '@mungini/session';

export const revealWhatsapp = async (client: SessionClient, offerId: string): Promise<string | null> => {
  const response = await client.api.POST('/api/guest/listings/{listingId}/contact', { params: { path: { listingId: offerId } } });
  return response.data?.data.whatsappNumber ?? null;
};

export const sendOfferMessage = async (client: SessionClient, offerId: string, body: string): Promise<boolean> => {
  const started = await client.api.POST('/api/guest/listings/{listingId}/threads', { params: { path: { listingId: offerId } } });
  if (started.error || !started.data) return false;
  const sent = await client.api.POST('/api/guest/listings/{listingId}/thread/messages', { params: { path: { listingId: offerId } }, body: { body } });
  return !sent.error;
};

export const reportOffer = async (client: SessionClient, offerId: string, reasonCode: string, note: string): Promise<boolean> => {
  const response = await client.api.POST('/api/guest/listings/{listingId}/reports', { params: { path: { listingId: offerId } }, body: { reasonCode, ...(note.trim() ? { note: note.trim() } : {}) } });
  return !response.error;
};
