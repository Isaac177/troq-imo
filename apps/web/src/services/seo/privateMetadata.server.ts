import type { Metadata } from 'next';
import { currentLanguage } from '@/services/guest/context.server';
import { seoCopy } from '@/services/seo/seoCopy.server';
import { buildMetadata } from '@/utils/seo/buildMetadata';

export const privateMetadata = async (page: string, path: string): Promise<Metadata> => {
  const language = await currentLanguage();
  const t = seoCopy(language);
  return buildMetadata({ title: t(`pages.${page}`), description: t('siteDescription'), path, language, index: false });
};
