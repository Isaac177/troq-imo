import { useCallback, useMemo, useState } from 'react';
import type { AttributeDefinition, FilterControls, FilterState } from '@mungini/types';
import {
  activeFilterCount,
  buildFilterQuery,
  clearAttributeFilter,
  clearFilterParams,
  filterableDefinitions,
  parseFilterQuery,
  setBooleanFilter,
  setSingleFilter,
  toggleFilterValue,
} from '@mungini/utils';

type Options = {
  definitions: AttributeDefinition[];
  query?: string;
  initialQuery?: string;
  onQueryChange?: (query: string) => void;
};

export const useListingFilters = ({ definitions, query, initialQuery = '', onQueryChange }: Options) => {
  const [internal, setInternal] = useState(initialQuery);
  const current = query ?? internal;
  const state = useMemo<FilterState>(() => parseFilterQuery(current, definitions), [current, definitions]);
  const filterable = useMemo(() => filterableDefinitions(definitions), [definitions]);

  const commit = useCallback(
    (next: FilterState) => {
      const text = buildFilterQuery(next, definitions);
      if (query === undefined) setInternal(text);
      onQueryChange?.(text);
    },
    [definitions, query, onQueryChange],
  );

  const controls = useMemo<FilterControls>(
    () => ({
      valuesOf: (param) => state[param] ?? [],
      valueOf: (param) => state[param]?.[0] ?? '',
      setSingle: (param, value) => commit(setSingleFilter(state, param, value)),
      toggle: (param, value) => commit(toggleFilterValue(state, param, value)),
      setBoolean: (param, checked) => commit(setBooleanFilter(state, param, checked)),
    }),
    [state, commit],
  );

  return {
    ...controls,
    state,
    filterable,
    queryString: buildFilterQuery(state, definitions),
    activeCount: activeFilterCount(state, definitions),
    controls,
    clearAttribute: (definition: AttributeDefinition) => commit(clearAttributeFilter(state, definition)),
    clearParams: (params: string[]) => commit(clearFilterParams(state, params)),
    clearAll: () => commit({}),
  };
};
