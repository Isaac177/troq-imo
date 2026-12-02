import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue, type SelectOption } from '@mungini/ui-web';
import { listParentRegions } from '@/services/regions/regions.api';

const parentLevels = (level: string) => (level === 'COMMUNE' ? ['CITY'] : level === 'NEIGHBORHOOD' ? ['COMMUNE', 'CITY'] : []);

export const useRegionParents = (cityCode: string, level: string, enabled: boolean, nameOf: (nameEn: string, nameFr: string) => string, levelLabel: (level: string) => string) => {
  const { client } = useSession();
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);
  const query = useDebouncedValue(search, 250);

  useEffect(() => {
    const levels = parentLevels(level);
    if (!enabled || !cityCode || levels.length === 0) {
      setOptions([]);
      return undefined;
    }
    let alive = true;
    setLoading(true);
    void Promise.all(levels.map((value) => listParentRegions(client, cityCode, value, query))).then((results) => {
      if (!alive) return;
      setLoading(false);
      setOptions(results.flatMap((result) => result.data?.items ?? []).map((item) => ({ value: item.id, label: nameOf(item.nameEn, item.nameFr), detail: levelLabel(item.level) })));
    }).catch(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [client, cityCode, level, enabled, query]);

  return { options, search, setSearch, loading };
};
