import type { SessionClient } from '@mungini/session';
import type { ProductSummary } from '@/types/product/product';

export const getProduct = async (client: SessionClient): Promise<ProductSummary | null> => {
  const response = await client.api.GET('/api/public/product');
  return response.data?.data ?? null;
};
