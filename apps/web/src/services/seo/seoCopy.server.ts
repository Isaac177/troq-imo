import { createServerI18n } from '@mungini/i18n/server';

export type SeoCopy = (key: string, options?: Record<string, string | number>) => string;

export const seoCopy = (language: 'en' | 'fr'): SeoCopy =>
  createServerI18n(language).getFixedT(language, 'guestSeo') as unknown as SeoCopy;
