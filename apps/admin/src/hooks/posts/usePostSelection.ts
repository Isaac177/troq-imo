import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { listPosts } from '@/services/posts/posts.api';
import type { PostItem } from '@/types/posts/posts';
import { SELECT_ALL_LIMIT } from '@/utils/posts/moderation';

type Query = { status: string; listingType: string; q: string };

const PAGE = 100;

export const usePostSelection = (rows: PostItem[], total: number, query: Query, enabled: boolean) => {
  const { client } = useSession();
  const [chosen, setChosen] = useState<ReadonlyMap<string, number>>(new Map());
  const [gathering, setGathering] = useState(false);
  const { status, listingType, q } = query;

  useEffect(() => {
    setChosen(new Map());
  }, [status, listingType, q, enabled]);

  const update = (change: (draft: Map<string, number>) => void) =>
    setChosen((current) => {
      const draft = new Map(current);
      change(draft);
      return draft;
    });

  const onToggle = (id: string) =>
    update((draft) => {
      const row = rows.find((item) => item.id === id);
      if (draft.has(id)) draft.delete(id);
      else if (row) draft.set(id, row.version);
    });

  const onToggleAll = (ids: string[], checked: boolean) =>
    update((draft) => {
      for (const id of ids) {
        const row = rows.find((item) => item.id === id);
        if (!checked) draft.delete(id);
        else if (row) draft.set(id, row.version);
      }
    });

  const selectAllMatching = async () => {
    setGathering(true);
    const all = new Map<string, number>();
    for (let page = 1; all.size < Math.min(total, SELECT_ALL_LIMIT); page += 1) {
      const result = await listPosts(client, { status, listingType, q, page, pageSize: PAGE });
      if (result.error || !result.data || result.data.items.length === 0) break;
      for (const item of result.data.items) all.set(item.id, item.version);
    }
    setChosen(all);
    setGathering(false);
  };

  const pageAllSelected = rows.length > 0 && rows.every((row) => chosen.has(row.id));

  return {
    chosen,
    selection: enabled ? { selected: new Set(chosen.keys()) as ReadonlySet<string>, onToggle, onToggleAll } : undefined,
    count: chosen.size,
    clear: () => setChosen(new Map()),
    remove: (ids: string[]) => update((draft) => ids.forEach((id) => draft.delete(id))),
    gathering,
    selectAllMatching,
    canSelectAll: enabled && pageAllSelected && total > chosen.size,
    limit: SELECT_ALL_LIMIT,
  };
};
