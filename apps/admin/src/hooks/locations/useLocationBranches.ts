import { useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { listCityRegions } from '@/services/regions/regions.api';
import { buildLocationRows } from '@/utils/locations/locationRows';
import type { CityBranch } from '@/types/locations/locations';
import type { City } from '@/types/cities/cities';

export const useLocationBranches = (cities: City[], refreshToken: number) => {
  const { client } = useSession();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [branches, setBranches] = useState<Record<string, CityBranch>>({});
  const loadedFor = useRef(refreshToken);

  const load = (code: string) => {
    setBranches((current) => ({ ...current, [code]: { regions: current[code]?.regions ?? [], loading: true } }));
    void listCityRegions(client, code).then((result) => {
      setBranches((current) => ({ ...current, [code]: { regions: result.data ?? [], loading: false } }));
    }).catch(() => {
      setBranches((current) => ({ ...current, [code]: { regions: [], loading: false } }));
    });
  };

  useEffect(() => {
    if (loadedFor.current === refreshToken) return;
    loadedFor.current = refreshToken;
    Object.keys(branches).forEach(load);
  }, [refreshToken]);

  const toggle = (key: string, isCity: boolean) => {
    const open = expanded.has(key);
    setExpanded((current) => {
      const next = new Set(current);
      if (open) next.delete(key);
      else next.add(key);
      return next;
    });
    if (isCity && !open) load(key);
  };

  const expand = (key: string) => setExpanded((current) => new Set(current).add(key));

  const rows = useMemo(() => buildLocationRows(cities, expanded, branches), [cities, expanded, branches]);

  return {
    rows,
    toggle,
    expand,
    isExpanded: (key: string) => expanded.has(key),
    isLoading: (code: string) => branches[code]?.loading === true,
    rootOf: (code: string) => branches[code]?.regions.find((region) => region.level === 'CITY'),
  };
};
