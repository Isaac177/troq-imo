import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue, type SelectOption } from '@mungini/ui-web';
import { listReportReasons } from '@/services/reportReasons/reportReasons.api';

export const useStrikeReasons = (french: boolean, enabled: boolean) => {
  const { client } = useSession();
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);
  const query = useDebouncedValue(search, 250);

  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    setLoading(true);
    void listReportReasons(client, { search: query, status: 'ACTIVE', page: 1, pageSize: 20 }).then((result) => {
      if (!alive) return;
      setLoading(false);
      setOptions((result.data?.items ?? []).map((item) => ({ value: item.code, label: french ? item.nameFr : item.nameEn, detail: item.categoryPath ?? undefined })));
    }).catch(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [client, french, enabled, query]);

  return { search, setSearch, options, loading };
};
