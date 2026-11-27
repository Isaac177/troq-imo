import type { SessionClient } from './client';

export type ExtendedEnvelope<T> = {
  data?: { data: T };
  error?: { error?: { code?: string } };
};

type RequestInit = { params?: { path?: Record<string, string>; query?: Record<string, unknown> }; body?: unknown };

export type ExtendedApi = {
  GET: <T>(path: string, init?: RequestInit) => Promise<ExtendedEnvelope<T>>;
  POST: <T>(path: string, init?: RequestInit) => Promise<ExtendedEnvelope<T>>;
  PATCH: <T>(path: string, init?: RequestInit) => Promise<ExtendedEnvelope<T>>;
  PUT: <T>(path: string, init?: RequestInit) => Promise<ExtendedEnvelope<T>>;
  DELETE: <T>(path: string, init?: RequestInit) => Promise<ExtendedEnvelope<T>>;
};

export const extendedApi = (client: SessionClient) => client.api as unknown as ExtendedApi;
