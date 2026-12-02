import { load } from '@/services/guest/listings.server';
import type { SellerProfile } from '@/types/sellers/seller';

export const getSeller = (city: string, ownerId: string) => load<SellerProfile>(`/api/public/sellers/${encodeURIComponent(ownerId)}`, city);
