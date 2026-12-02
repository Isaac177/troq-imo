import { useMemo } from 'react';
import { useCategorySchema } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { fetchCategorySchema } from '@/services/posts/schema.api';

export type PhotoLimits = { min: number; max: number };

export const DEFAULT_MAX_PHOTOS = 12;

export const usePhotoLimits = (categoryId: string | null, enabled: boolean): PhotoLimits | null => {
  const { client, city } = useSession();
  const { i18n } = useTranslation();
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const fetchSchema = useMemo(() => fetchCategorySchema(client, language), [client, language]);
  const catalog = useCategorySchema({ fetchSchema, categoryId, city, enabled });
  return catalog.rules ? { min: catalog.rules.photosMin, max: catalog.rules.photosMax } : null;
};
