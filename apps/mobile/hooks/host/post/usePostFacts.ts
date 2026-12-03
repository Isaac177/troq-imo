import { useMemo } from 'react';
import { useCategorySchema } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatAttributeValue, sortAttributes } from '@mungini/utils';
import type { AttributeValue } from '@mungini/types';
import { fetchCategorySchema } from '@/services/host/schema.api';
import type { HostPost } from '@/types/host/posts';

type Translate = (key: string, params?: Record<string, string | number>) => string;

export const usePostFacts = (post: HostPost) => {
  const { client, city } = useSession();
  const { t, i18n } = useTranslation('attributes');
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const fetchSchema = useMemo(() => fetchCategorySchema(client, language), [client, language]);
  const catalog = useCategorySchema({ fetchSchema, categoryId: post.categoryId ?? null, city });
  const translate = t as unknown as Translate;
  const values = (post.attributes ?? {}) as Record<string, AttributeValue | undefined>;

  const facts = useMemo(
    () =>
      sortAttributes(catalog.attributes)
        .filter((definition) => definition.valueType !== 'MULTI_CHOICE')
        .map((definition) => ({
          key: definition.key,
          label: definition.label,
          value: formatAttributeValue(definition, values[definition.key], { locale: i18n.language, translate, options: definition.optionSet ? catalog.optionSets[definition.optionSet] : undefined }),
        }))
        .filter((fact) => fact.value !== ''),
    [catalog.attributes, catalog.optionSets, post, i18n.language],
  );

  const lists = useMemo(
    () =>
      sortAttributes(catalog.attributes)
        .filter((definition) => definition.valueType === 'MULTI_CHOICE')
        .map((definition) => {
          const chosen = Array.isArray(values[definition.key]) ? (values[definition.key] as string[]) : [];
          const options = definition.optionSet ? (catalog.optionSets[definition.optionSet] ?? []) : [];
          return { key: definition.key, label: definition.label, items: chosen.map((code) => ({ code, label: options.find((entry) => entry.code === code)?.label ?? code })) };
        })
        .filter((list) => list.items.length > 0),
    [catalog.attributes, catalog.optionSets, post],
  );

  return {
    facts,
    lists,
    categoryName: catalog.schema?.category.breadcrumb.map((item) => item.name).join(' / ') ?? '',
    photoRules: catalog.rules ? { min: catalog.rules.photosMin, max: catalog.rules.photosMax } : null,
  };
};
