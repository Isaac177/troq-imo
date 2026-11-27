import { useEffect, useState } from 'react';
import type { SessionClient } from '@mungini/session';
import { listCities } from '@/services/cities/cities.api';
import type { City } from '@/types/cities/cities';

export const useCities = (client: SessionClient) => {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    void listCities(client)
      .then((items) => {
        if (!active) return;
        setCities(items);
        setFailed(false);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client, reloadKey]);

  return {
    cities,
    loading,
    failed,
    reload: () => setReloadKey((value) => value + 1),
  };
};
