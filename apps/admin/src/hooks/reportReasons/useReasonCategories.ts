import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue, type SelectOption } from '@mungini/ui-web';
import { listCategories } from '@/services/categories/categories.api';

export const useReasonCategories = (locale: string, enabled: boolean) => {
  const { client } = useSession();
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);
  const query = useDebouncedValue(search, 250);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    setLoading(true);
    void listCategories(client, { locale, parentId: '', flat: true, search: query, status: 'ACTIVE', page: 1, pageSize: 20 }).then((result) => {
      if (!active) return;
      setLoading(false);
      setOptions((result.data?.items ?? []).map((item) => ({ value: item.id, label: item.name || item.slug, detail: item.path })));
    }).catch(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [client, locale, enabled, query]);

  return { search, setSearch, options, loading };
};
