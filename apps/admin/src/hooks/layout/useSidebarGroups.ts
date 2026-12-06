import { useCallback, useMemo, useState } from 'react';
import { navGroups, type NavGroup } from '@/modules/navGroups';
import type { ModuleDefinition } from '@/types/modules/module';

const STORAGE_KEY = 'mungini.admin.nav.closed';

const readClosed = (): string[] => {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
};

export type SidebarEntry =
  | { kind: 'link'; module: ModuleDefinition }
  | { kind: 'group'; group: NavGroup; children: ModuleDefinition[] };

const isActive = (module: ModuleDefinition, path: string) => (module.route === '/' ? path === '/' : path === module.route || path.startsWith(`${module.route}/`));

export const useSidebarGroups = (modules: ModuleDefinition[], activePath: string) => {
  const [closed, setClosed] = useState<string[]>(readClosed);

  const entries = useMemo<SidebarEntry[]>(() => {
    const grouped = new Set(navGroups.flatMap((group) => group.modules));
    const result: SidebarEntry[] = [];
    for (const group of navGroups) {
      const children = group.modules.map((id) => modules.find((module) => module.id === id)).filter((module): module is ModuleDefinition => Boolean(module));
      const [only] = children;
      if (children.length === 1 && only) result.push({ kind: 'link', module: only });
      if (children.length > 1) result.push({ kind: 'group', group, children });
    }
    for (const module of modules) if (!grouped.has(module.id)) result.push({ kind: 'link', module });
    return result;
  }, [modules]);

  const toggle = useCallback((id: string) => {
    setClosed((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isOpen = (entry: Extract<SidebarEntry, { kind: 'group' }>) => entry.children.some((module) => isActive(module, activePath)) || !closed.includes(entry.group.id);

  return { entries, toggle, isOpen, isActive: (module: ModuleDefinition) => isActive(module, activePath) };
};
