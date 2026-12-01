import { createContext } from 'react';

export type FilterNavigation = {
  pending: boolean;
  start: (task: () => void) => void;
  query: string;
  setQuery: (query: string) => void;
};

export const FilterNavigationContext = createContext<FilterNavigation>({ pending: false, start: (task) => task(), query: '', setQuery: () => undefined });
