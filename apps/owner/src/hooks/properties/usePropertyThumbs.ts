import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { propertyMediaUrl } from '@/services/properties/thumbs.api';

type CoverRow = { coverMediaId?: string | null };

export const usePropertyThumbs = (rows: CoverRow[]) => {
  const { client } = useSession();
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const pending = rows.map((row) => row.coverMediaId).filter((id): id is string => Boolean(id) && !urls[id as string]);
    if (pending.length === 0) return;
    void Promise.all(pending.map(async (id) => [id, await propertyMediaUrl(client, id)] as const)).then((entries) => {
      if (!active) return;
      setUrls((current) => ({ ...current, ...Object.fromEntries(entries.filter((entry): entry is readonly [string, string] => Boolean(entry[1]))) }));
    });
    return () => {
      active = false;
    };
  }, [client, rows]);

  return (row: CoverRow) => (row.coverMediaId ? urls[row.coverMediaId] ?? null : null);
};
