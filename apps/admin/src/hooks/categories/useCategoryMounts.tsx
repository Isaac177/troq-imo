import { useCallback, useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { deleteMount, listMounts } from '@/services/categories/categoryAttributes.api';
import { mountColumns } from './mountColumns';
import { useMountEditor } from './useMountEditor';
import type { CategoryMount } from '@/types/categories/mounts';

const PAGE_SIZE = 10;

export const useCategoryMounts = (categoryId: string) => {
  const { t, i18n } = useTranslation('adminCategoryRules');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const locale = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [rows, setRows] = useState<CategoryMount[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<CategoryMount | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = useCallback(() => setRefreshToken((value) => value + 1), []);
  const editor = useMountEditor({ categoryId, locale, onSaved: refresh });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void listMounts(client, categoryId, locale, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      if (!result.data) {
        setError(translate('errors.generic'));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setError(translate('errors.generic'));
    });
    return () => {
      active = false;
    };
  }, [client, categoryId, locale, page, refreshToken, translate]);

  useEffect(() => {
    if (!loading && !error && rows.length === 0 && total > 0 && page > 1) setPage((value) => value - 1);
  }, [loading, error, rows.length, total, page]);

  const confirmRemove = async () => {
    if (!removing) return;
    setBusy(true);
    const result = await deleteMount(client, removing.id).catch(() => null);
    setBusy(false);
    setRemoving(null);
    if (!result?.data) {
      toast({ title: translate('errors.generic'), tone: 'danger' });
      return;
    }
    toast({ title: translate('attributes.removed'), tone: 'success' });
    refresh();
  };

  const rowActions = (row: CategoryMount): ActionItem[] => [
    { key: 'edit', label: translate('attributes.edit'), icon: <Pencil />, onSelect: () => editor.openEdit(row) },
    { key: 'remove', label: translate('attributes.remove'), icon: <Trash2 />, onSelect: () => setRemoving(row), destructive: true, separatorBefore: true },
  ];

  return {
    rows,
    total,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    loading,
    error,
    editor,
    rowActions,
    columns: mountColumns(translate),
    removing,
    busy,
    cancelRemove: () => setRemoving(null),
    confirmRemove,
    labels: {
      title: translate('attributes.title'),
      subtitle: translate('attributes.subtitle'),
      add: translate('attributes.add'),
      table: translate('attributes.table'),
      empty: translate('attributes.empty'),
      emptyHint: translate('attributes.emptyHint'),
      removeTitle: translate('attributes.removeTitle'),
      removeBody: translate('attributes.removeBody', { name: removing?.label ?? '' }),
      remove: translate('attributes.remove'),
    },
  };
};

export type CategoryMountsView = ReturnType<typeof useCategoryMounts>;
