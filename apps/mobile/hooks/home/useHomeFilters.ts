import { useCallback, useMemo, useState } from 'react';
import type { AdvancedFilters, HomeFilters } from '@/types/home/home';
import { countAdvancedFilters, emptyAdvancedFilters } from '@/utils/home/advancedFilters';

export const useHomeFilters = () => {
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [advanced, setAdvanced] = useState<AdvancedFilters>(emptyAdvancedFilters);

  const filters: HomeFilters = useMemo(() => ({ query, category, ...advanced }), [query, category, advanced]);
  const advancedCount = countAdvancedFilters(advanced);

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
    advanced,
    advancedCount,
    applyAdvanced: setAdvanced,
    filtered: query !== '' || category !== null || advancedCount > 0,
  };
};
