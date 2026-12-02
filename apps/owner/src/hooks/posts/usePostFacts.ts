import { useMemo } from 'react';
import { useCategorySchema } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatAttributeValue, sortAttributes } from '@mungini/utils';
import type { AttributeValue } from '@mungini/types';
import { fetchCategorySchema } from '@/services/posts/schema.api';

export type PostFact = { key: string; label: string; value: string };
export type PostListItem = { code: string; label: string; icon: string | null };
export type PostList = { key: string; label: string; items: PostListItem[] };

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
      .filter((definition) => definition.valueType !== 'MULTI_CHOICE')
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
  const lists = useMemo<PostList[]>(
    () => sortAttributes(catalog.attributes)
      .filter((definition) => definition.valueType === 'MULTI_CHOICE')
      .map((definition) => {
        const chosen = Array.isArray(values[definition.key]) ? (values[definition.key] as string[]) : [];
        const options = definition.optionSet ? catalog.optionSets[definition.optionSet] ?? [] : [];
        const items = chosen.map((code) => {
          const option = options.find((entry) => entry.code === code);
          const icon = option?.meta?.icon;
          return { code, label: option?.label ?? code, icon: typeof icon === 'string' ? icon : null };
        });
        return { key: definition.key, label: definition.label, items };
      })
      .filter((list) => list.items.length > 0),
    [catalog.attributes, catalog.optionSets, post],
  );
  return { facts, lists, loading: catalog.loading, categoryName: catalog.schema?.category.breadcrumb.map((item) => item.name).join(' / ') ?? '' };
};
