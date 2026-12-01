import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import type { AuthCity } from '@/types/auth/auth';

export const useAuthCities = (enabled: boolean) => {
  const { client } = useSession();
  const [cities, setCities] = useState<AuthCity[]>([]);

  useEffect(() => {
    if (!enabled || cities.length > 0) return;
    let live = true;
    void client.api
      .GET('/api/public/cities')
      .then(({ data }) => {
        if (live && data) setCities(data.data.map((item) => ({ code: item.code, name: item.name })));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, enabled, cities.length]);

  return cities;
};
