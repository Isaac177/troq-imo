import { useCallback, useMemo, useState } from 'react';
import type { HomeFilters } from '@/types/home/home';
import { emptyAdvancedFilters } from '@/utils/home/advancedFilters';

export const useHomeFilters = () => {
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');

  const filters: HomeFilters = useMemo(() => ({ query, category: null, ...emptyAdvancedFilters }), [query]);

  const submit = useCallback(() => setQuery(draft.trim()), [draft]);

  return {
    draft,
    setDraft,
    submit,
    filters,
    filtered: query !== '',
  };
};
