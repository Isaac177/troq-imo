import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { ownerApi } from '@/services/owner/owner.api';
import type { AssistantComposerView } from '@/hooks/assistant/useAssistantComposer';

const PAGE_SIZE = 20;
const LIMIT = 10;

export const useComposerProperties = (composer: AssistantComposerView) => {
  const { client } = useSession();
  const t = composer.labels.translate;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, 250);
  const [items, setItems] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !composer.ownerId) return;
    let active = true;
    setLoading(true);
    void ownerApi(client).properties(composer.ownerId, 1, PAGE_SIZE, debounced.trim()).then((result) => {
      if (!active) return;
      setItems((result.data?.items ?? []).map((item) => ({ id: item.id, name: composer.labels.language === 'fr' ? item.nameFr || item.nameEn : item.nameEn || item.nameFr })));
    }).catch(() => undefined).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [client, open, composer.ownerId, debounced, composer.labels.language]);

  const selected = composer.propertyIds;
  const toggle = (id: string) => composer.setPropertyIds(selected.includes(id) ? selected.filter((value) => value !== id) : selected.length >= LIMIT ? selected : [...selected, id]);

  return {
    open, setOpen, search, setSearch, items, loading, selected, toggle,
    clear: () => composer.setPropertyIds([]),
    count: selected.length,
    atLimit: selected.length >= LIMIT,
    labels: { title: t('batchTitle'), hint: t('batchHint'), search: t('batchSearch'), selected: t('batchSelected'), empty: t('batchEmpty'), clear: t('batchClear') },
  };
};

export type ComposerPropertiesView = ReturnType<typeof useComposerProperties>;
