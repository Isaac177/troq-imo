import { useEffect } from 'react';
import { trackActivity } from '@mungini/session';
import type { ShellRoute } from '@/types/navigation/routes';
import type { ShellTab } from '@/types/navigation/shellTabs';

export const useScreenTracking = (tab: ShellTab, stack: ShellRoute[]) => {
  const top = stack[stack.length - 1];
  const screen = top ? top.kind : tab;
  const id = top?.kind === 'post' ? top.id : null;

  useEffect(() => {
    if (id) return;
    trackActivity({ kind: 'screen_view', screen });
  }, [screen, id]);
};
