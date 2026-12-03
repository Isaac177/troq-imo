import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { listCities } from '@/services/cities/cities.api';
import type { AuthCity } from '@/types/auth/auth';

export const useAuthCities = (enabled: boolean) => {
  const { client } = useSession();
  const [cities, setCities] = useState<AuthCity[]>([]);

  useEffect(() => {
    if (!enabled || cities.length > 0) return undefined;
    let live = true;
    void listCities(client)
      .then((items) => {
        if (live) setCities(items.map((item) => ({ code: item.code, name: item.name })));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, enabled, cities.length]);

  return cities;
};
