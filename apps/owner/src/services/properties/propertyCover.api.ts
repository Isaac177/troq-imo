import type { SessionClient } from '@mungini/session';
import { listMedia, updateMedia } from '@/services/properties/properties.api';

export const ensureCover = async (client: SessionClient, propertyId: string) => {
  const result = await listMedia(client, propertyId);
  const media = result.data ?? [];
  const first = [...media].sort((left, right) => left.sortOrder - right.sortOrder).find((item) => item.status === 'READY');
  if (!first || media.some((item) => item.isCover)) return;
  await updateMedia(client, propertyId, first.id, { expectedVersion: first.version, isCover: true });
};
