import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { ownerApi, type PropertyView } from '@/services/owner/owner.api';
import { usePropertyThumbs } from '@/hooks/properties/usePropertyThumbs';

const PAGE_SIZE = 50;

export const usePostPropertyOptions = (open: boolean, ownerId: string, preset: PropertyView | null) => {
  const { client } = useSession();
  const { i18n } = useTranslation('ownerPostEditor');
  const api = useMemo(() => ownerApi(client), [client]);
  const [search, setSearch] = useState('');
  const term = useDebouncedValue(search, 250);
  const [properties, setProperties] = useState<PropertyView[]>([]);
  const [loading, setLoading] = useState(false);
  const thumb = usePropertyThumbs(properties);

  useEffect(() => {
    if (open) setSearch('');
  }, [open]);

  useEffect(() => {
    if (!open || !ownerId) return;
    let active = true;
    setLoading(true);
    void api.properties(ownerId, 1, PAGE_SIZE, term).then((result) => {
      if (active && result.data) setProperties(result.data.items);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [api, open, ownerId, term]);

  const all = preset && !properties.some((item) => item.id === preset.id) ? [preset, ...properties] : properties;
  const fr = i18n.language.startsWith('fr');
  const options = all.map((item) => ({
    value: item.id,
    label: fr ? item.nameFr || item.nameEn : item.nameEn || item.nameFr,
    detail: item.neighborhood,
    image: thumb(item),
  }));

  return { all, options, search, setSearch, loading };
};
