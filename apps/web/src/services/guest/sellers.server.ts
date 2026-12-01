import { load } from '@/services/guest/offers.server';
import type { SellerProfile } from '@/types/sellers/seller';

export const getSeller = (city: string, ownerId: string) => load<SellerProfile>(`/api/public/sellers/${encodeURIComponent(ownerId)}`, city);
