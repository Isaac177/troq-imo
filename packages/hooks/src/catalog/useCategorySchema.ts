import { useCallback, useMemo } from 'react';
import type { CategorySchema } from '@mungini/types';
import { cardAttributeDefinitions, filterableDefinitions, groupAttributes } from '@mungini/utils';
import type { FetchCategorySchema } from './types';
import { useAsyncResource } from './useAsyncResource';

type Options = {
  fetchSchema: FetchCategorySchema;
  categoryId: string | null;
  city: string;
  enabled?: boolean;
};

export const useCategorySchema = ({ fetchSchema, categoryId, city, enabled = true }: Options) => {
  const load = useCallback(() => fetchSchema(categoryId ?? '', city), [fetchSchema, categoryId, city]);
  const active = enabled && categoryId !== null && categoryId !== '' && city !== '';
  const resource = useAsyncResource<CategorySchema>(load, `${categoryId ?? ''}:${city}`, active);
  const schema = active ? resource.data : null;
  const attributes = useMemo(() => schema?.attributes ?? [], [schema]);
  const groups = useMemo(() => schema?.groups ?? [], [schema]);
  const sections = useMemo(() => groupAttributes(attributes, groups), [attributes, groups]);
  const filterable = useMemo(() => filterableDefinitions(attributes), [attributes]);
  const cardDefinitions = useMemo(() => cardAttributeDefinitions(attributes), [attributes]);
  return {
    schema,
    rules: schema?.category.rules ?? null,
    attributes,
    groups,
    sections,
    filterable,
    cardDefinitions,
    optionSets: schema?.optionSets ?? {},
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
  };
};
