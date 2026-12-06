import { defaultShareFile } from '@/utils/seo/shareImage.server';

const IMAGE_CACHE = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800';
const FALLBACK_CACHE = 'public, max-age=300, s-maxage=300';

export const jpegResponse = (bytes: Buffer): Response =>
  new Response(new Uint8Array(bytes), { headers: { 'content-type': 'image/jpeg', 'cache-control': IMAGE_CACHE } });

export const fallbackResponse = async (): Promise<Response> =>
  new Response(new Uint8Array(await defaultShareFile()), { headers: { 'content-type': 'image/png', 'cache-control': FALLBACK_CACHE } });
