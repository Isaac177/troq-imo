import { useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { listAllSiblings } from '@/services/categories/categories.api';
import type { AdminCategory } from '@/types/categories/categories';

type Branch = { items: AdminCategory[]; loading: boolean };

export const useCategoryTree = (roots: AdminCategory[], locale: string, refreshToken: number, enabled: boolean) => {
  const { client } = useSession();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [branches, setBranches] = useState<Record<string, Branch>>({});
  const loadedFor = useRef(refreshToken);

  const load = (id: string) => {
    setBranches((current) => ({ ...current, [id]: { items: current[id]?.items ?? [], loading: true } }));
    void listAllSiblings(client, locale, id).then((result) => {
      setBranches((current) => ({ ...current, [id]: { items: result.data ?? [], loading: false } }));
    }).catch(() => {
      setBranches((current) => ({ ...current, [id]: { items: [], loading: false } }));
    });
  };

  useEffect(() => {
    if (loadedFor.current === refreshToken) return;
    loadedFor.current = refreshToken;
    expanded.forEach((id) => load(id));
  }, [refreshToken]);

  const toggle = (id: string) => {
    const open = expanded.has(id);
    setExpanded((current) => {
      const next = new Set(current);
      if (open) next.delete(id);
      else next.add(id);
      return next;
    });
    if (!open) load(id);
  };

  const { rows, depths } = useMemo(() => {
    const flattened: AdminCategory[] = [];
    const levels: Record<string, number> = {};
    const walk = (items: AdminCategory[], depth: number) => {
      for (const item of items) {
        flattened.push(item);
        levels[item.id] = depth;
        if (expanded.has(item.id)) walk(branches[item.id]?.items ?? [], depth + 1);
      }
    };
    walk(enabled ? roots : [], 0);
    return { rows: enabled ? flattened : roots, depths: levels };
  }, [roots, expanded, branches, enabled]);

  return {
    rows,
    depthOf: (id: string) => depths[id] ?? 0,
    isExpanded: (id: string) => expanded.has(id),
    isLoading: (id: string) => branches[id]?.loading === true,
    toggle,
  };
};

export type CategoryTree = ReturnType<typeof useCategoryTree>;
