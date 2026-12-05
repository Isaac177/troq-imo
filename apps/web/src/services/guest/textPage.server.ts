import { apiBaseUrl } from '@/env';
import type { TextPageData } from '@/types/legal/textPage';

const base = apiBaseUrl.replace(/\/$/, '');

export const loadTextPage = async (slug: string): Promise<TextPageData | null> => {
  try {
    const response = await fetch(`${base}/api/public/text-pages/${encodeURIComponent(slug)}`, { next: { revalidate: 300 } });
    if (!response.ok) return null;
    const body = (await response.json()) as { data?: TextPageData };
    return body.data ?? null;
  } catch {
    return null;
  }
};
