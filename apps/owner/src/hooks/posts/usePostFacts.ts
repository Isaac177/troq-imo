import { useMemo } from 'react';
import { useCategorySchema } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatAttributeValue, sortAttributes } from '@mungini/utils';
import type { AttributeValue } from '@mungini/types';
import { fetchCategorySchema } from '@/services/posts/schema.api';

export type PostFact = { key: string; label: string; value: string };

type Source = { categoryId?: string | null; attributes: object } | null;
type Translate = (key: string, params?: Record<string, string | number>) => string;

export const usePostFacts = (post: Source) => {
  const { client, city } = useSession();
  const { t, i18n } = useTranslation('attributes');
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const fetchSchema = useMemo(() => fetchCategorySchema(client, language), [client, language]);
  const catalog = useCategorySchema({ fetchSchema, categoryId: post?.categoryId ?? null, city });
  const translate = t as unknown as Translate;
  const values = (post?.attributes ?? {}) as Record<string, AttributeValue | undefined>;
  const facts = useMemo<PostFact[]>(
    () => sortAttributes(catalog.attributes)
      .map((definition) => ({
        key: definition.key,
        label: definition.label,
        value: formatAttributeValue(definition, values[definition.key], {
          locale: i18n.language,
          translate,
          options: definition.optionSet ? catalog.optionSets[definition.optionSet] : undefined,
        }),
      }))
      .filter((fact) => fact.value !== ''),
    [catalog.attributes, catalog.optionSets, post, i18n.language],
  );
  return { facts, loading: catalog.loading, categoryName: catalog.schema?.category.breadcrumb.map((item) => item.name).join(' / ') ?? '' };
};
