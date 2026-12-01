import { useEffect, useState } from 'react';

export const useBulkSelection = <Row,>(rows: Row[], getId: (row: Row) => string, enabled: boolean, resetKey: string) => {
  const [chosen, setChosen] = useState<ReadonlyMap<string, Row>>(new Map());

  useEffect(() => {
    setChosen(new Map());
  }, [resetKey, enabled]);

  const update = (change: (draft: Map<string, Row>) => void) =>
    setChosen((current) => {
      const draft = new Map(current);
      change(draft);
      return draft;
    });

  const onToggle = (id: string) =>
    update((draft) => {
      const row = rows.find((item) => getId(item) === id);
      if (draft.has(id)) draft.delete(id);
      else if (row) draft.set(id, row);
    });

  const onToggleAll = (ids: string[], checked: boolean) =>
    update((draft) => {
      for (const id of ids) {
        const row = rows.find((item) => getId(item) === id);
        if (!checked) draft.delete(id);
        else if (row) draft.set(id, row);
      }
    });

  return {
    chosen,
    count: chosen.size,
    selection: enabled ? { selected: new Set(chosen.keys()) as ReadonlySet<string>, onToggle, onToggleAll } : undefined,
    clear: () => setChosen(new Map()),
    remove: (ids: string[]) => update((draft) => ids.forEach((id) => draft.delete(id))),
  };
};
