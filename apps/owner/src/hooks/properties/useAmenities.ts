import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { listAmenities, listAmenityGroups, type Amenity, type AmenityGroup } from '@/services/properties/properties.api';

export const useAmenities = (value: string[], onChange: (next: string[]) => void) => {
  const { t, i18n } = useTranslation('ownerPosts');
  const translate = t as unknown as (key: string) => string;
  const { client } = useSession();
  const [groups, setGroups] = useState<AmenityGroup[]>([]);
  const [items, setItems] = useState<Amenity[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void Promise.all([listAmenityGroups(client, i18n.language), listAmenities(client, i18n.language)])
      .then(([groupResult, itemResult]) => {
        if (!active) return;
        setGroups(groupResult.data ?? []);
        setItems(itemResult.data ?? []);
      })
      .catch(() => undefined)
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [client, i18n.language]);

  const activeCodes = useMemo(() => new Set(items.map((item) => item.code)), [items]);
  const inactive = value.filter((code) => !activeCodes.has(code));
  const term = search.trim().toLowerCase();
  const grouped = groups
    .map((group) => ({
      code: group.code,
      name: group.name,
      items: items.filter((item) => item.groupCode === group.code && (!term || item.name.toLowerCase().includes(term) || item.code.toLowerCase().includes(term))),
    }))
    .filter((group) => group.items.length > 0);

  const toggle = (code: string) => {
    onChange(value.includes(code) ? value.filter((item) => item !== code) : [...value, code]);
  };
  const clear = () => onChange([]);

  return {
    grouped,
    items,
    inactive,
    loading,
    search,
    setSearch,
    toggle,
    clear,
    selected: value.length,
    showSearch: items.length > 12,
    labels: {
      title: translate('amenities'),
      search: translate('amenitySearch'),
      selected: translate('amenitySelected'),
      clear: translate('amenityClear'),
      inactive: translate('amenityInactive'),
    },
  };
};
