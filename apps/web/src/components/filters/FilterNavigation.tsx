'use client';

import type { ReactNode } from 'react';
import { FilterNavigationContext } from '@/hooks/filters/FilterNavigationContext';
import { useFilterNavigationState } from '@/hooks/filters/useFilterNavigationState';

type Props = { children: ReactNode };

export default function FilterNavigation({ children }: Props) {
  const state = useFilterNavigationState();
  return <FilterNavigationContext.Provider value={state}>{children}</FilterNavigationContext.Provider>;
}
