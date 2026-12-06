import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type { FavouritesData, InsightsResult, LiveData, Maintenance, Retention, SearchData, SessionsPage, VisitorsData } from '@/types/insights/insights';

type Wrapped<T> = { data: T };

const read = async <T>(client: SessionClient, path: string, query?: Record<string, unknown>): Promise<InsightsResult<T>> => {
  const response = await extendedApi(client).GET<Wrapped<T>>(path, query ? { params: { query } } : undefined);
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data.data, error: null };
};

const direct = async <T>(client: SessionClient, method: 'GET' | 'PUT' | 'POST', path: string, body?: unknown): Promise<InsightsResult<T>> => {
  const api = extendedApi(client);
  const response = method === 'GET' ? await api.GET<T>(path) : method === 'PUT' ? await api.PUT<T>(path, { body }) : await api.POST<T>(path, { body });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data, error: null };
};

export const getVisitors = (client: SessionClient, days: number) => read<VisitorsData>(client, '/api/admin/insights/visitors', { days });
export const getLive = (client: SessionClient) => read<LiveData>(client, '/api/admin/insights/live');
export const getSearch = (client: SessionClient, days: number) => read<SearchData>(client, '/api/admin/insights/search', { days });
export const getFavourites = (client: SessionClient, days: number) => read<FavouritesData>(client, '/api/admin/insights/favourites', { days });
export const getSessions = (client: SessionClient, query: { page: number; pageSize: number; active: boolean }) =>
  read<SessionsPage>(client, '/api/admin/insights/sessions', query);
export const getRetention = (client: SessionClient) => direct<Retention>(client, 'GET', '/api/admin/insights/retention');
export const saveRetention = (client: SessionClient, days: number) => direct<Retention>(client, 'PUT', '/api/admin/insights/retention', { days });
export const runMaintenance = (client: SessionClient) => direct<Maintenance>(client, 'POST', '/api/admin/insights/maintenance');
