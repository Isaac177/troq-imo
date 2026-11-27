import type { SessionClient } from '@mungini/session';
import type { TripPage, TripTab } from '@/types/trips/trips';

export const tripsPageSize = 10;

export const listTrips = async (
  client: SessionClient,
  page: number,
  tab: TripTab,
): Promise<TripPage> => {
  const result = await client.api.GET('/api/guest/reservations/mine', {
    params: { query: { page, pageSize: tripsPageSize, ...(tab === 'all' ? {} : { tab }) } },
  });
  if (!result.data) throw new Error(result.error?.error.code ?? 'TRIPS_LOAD_FAILED');
  return result.data.data;
};
