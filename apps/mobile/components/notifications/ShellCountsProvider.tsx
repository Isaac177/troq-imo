import type { ReactNode } from 'react';
import { ShellCountsContext } from '@/hooks/notifications/shellCountsContext';
import { useShellCountsState } from '@/hooks/notifications/useShellCountsState';

export default function ShellCountsProvider({ children }: { children: ReactNode }) {
  const counts = useShellCountsState();
  return <ShellCountsContext.Provider value={counts}>{children}</ShellCountsContext.Provider>;
}
