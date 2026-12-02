import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { listRegionCities, listRegionLabels } from '@/services/regions/regions.api';
import type { Region, RegionCity } from '@/types/regions/regions';

export const useRegionLookups = (refreshToken: number) => {
  const { client } = useSession();
  const [cities, setCities] = useState<RegionCity[]>([]);
  const [parents, setParents] = useState<Map<string, Region>>(new Map());

  useEffect(() => {
    let alive = true;
    void listRegionCities(client).then((result) => {
      if (alive) setCities(result.data?.items ?? []);
    }).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [client]);

  useEffect(() => {
    let alive = true;
    void Promise.all([listRegionLabels(client, 'CITY'), listRegionLabels(client, 'COMMUNE')]).then((results) => {
      if (!alive) return;
      const map = new Map<string, Region>();
      for (const result of results) for (const item of result.data?.items ?? []) map.set(item.id, item);
      setParents(map);
    }).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [client, refreshToken]);

  return { cities, parents };
};
