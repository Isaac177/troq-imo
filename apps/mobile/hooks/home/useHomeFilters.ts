import { useCallback, useMemo, useState } from 'react';
import type { HomeFilters } from '@/types/home/home';

export const useHomeFilters = () => {
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  const filters: HomeFilters = useMemo(() => ({ query, category }), [query, category]);

  const submit = useCallback(() => setQuery(draft.trim()), [draft]);
  const toggleCategory = useCallback((code: string | null) => setCategory((current) => (current === code ? null : code)), []);
  const selectCategory = useCallback((code: string | null) => setCategory(code), []);

  return {
    draft,
    setDraft,
    submit,
    filters,
    category,
    toggleCategory,
    selectCategory,
    filtered: query !== '' || category !== null,
  };
};
