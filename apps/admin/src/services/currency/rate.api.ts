import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';

export type UsdRate = { currency: string; cdfPerUnit: number; effectiveFrom: string };

export const getUsdRate = async (client: SessionClient): Promise<number | null> => {
  const response = await extendedApi(client).GET<UsdRate[]>('/api/public/currency-rates');
  return response.data?.data.find((item) => item.currency === 'USD')?.cdfPerUnit ?? null;
};

export const setUsdRate = async (client: SessionClient, cdfPerUnit: number): Promise<{ value: number | null; error: string | null }> => {
  const response = await extendedApi(client).PUT<UsdRate>('/api/admin/currency-rates/USD', { body: { cdfPerUnit } });
  if (response.error || !response.data) return { value: null, error: apiErrorCode(response.error) };
  return { value: response.data.data.cdfPerUnit, error: null };
};
