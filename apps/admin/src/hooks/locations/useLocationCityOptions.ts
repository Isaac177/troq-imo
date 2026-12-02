import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import type { SelectOption } from '@mungini/ui-web';
import { listRegionCities } from '@/services/regions/regions.api';

export const useLocationCityOptions = (refreshToken: number, pick: (nameEn: string, nameFr: string) => string) => {
  const { client } = useSession();
  const [options, setOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    let alive = true;
    void listRegionCities(client).then((result) => {
      if (alive) setOptions((result.data?.items ?? []).map((city) => ({ value: city.code, label: pick(city.nameEn, city.nameFr) })));
    }).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [client, refreshToken]);

  return options;
};
