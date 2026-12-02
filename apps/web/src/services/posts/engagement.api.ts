import { apiBaseUrl } from '@/env';
import type { EngagementPayload } from '@/types/posts/engagement';

const base = apiBaseUrl.replace(/\/$/, '');

export const sendEngagement = (city: string, offerId: string, payload: EngagementPayload): void => {
  void fetch(`${base}/api/public/listings/${encodeURIComponent(offerId)}/engagement`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-city': city },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => undefined);
};
