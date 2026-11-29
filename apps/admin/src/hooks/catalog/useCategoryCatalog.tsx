import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { StatusDot, useDebouncedValue, type SelectOption, type TableColumn } from '@mungini/ui-web';
import { formatDateTime } from '@mungini/utils';
import CategoryIcon from '@/components/catalog/CategoryIcon';
import { listCategories } from '@/services/catalog/catalog.api';
import { useCatalogError } from './useCatalogError';
import { pageNumber, useCatalogParams } from './useCatalogParams';
import { CATEGORY_STATUSES, type CatalogCategory } from '@/types/catalog/catalog';

const PAGE_SIZE = 10;

export const useCategoryCatalog = (timezone: string, onCatalogChanged: () => void) => {
  const { t, i18n } = useTranslation('adminCatalog');
  const translate = t as unknown as (key: string) => string;
  const message = useCatalogError();
  const { client, city } = useSession();
  const { params, update } = useCatalogParams();
  const search = params.get('q') ?? '';
  const statusParam = params.get('status') ?? 'ALL';
  const status = (CATEGORY_STATUSES as readonly string[]).includes(statusParam) ? statusParam : 'ALL';
  const page = pageNumber(params.get('page'));
  const [searchInput, setSearchInput] = useState(search);
  const term = useDebouncedValue(searchInput, 250);
  const [rows, setRows] = useState<CatalogCategory[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [settled, setSettled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const french = i18n.language.startsWith('fr');

  useEffect(() => {
    if (term.trim() !== search) update({ q: term.trim() || null, page: null });
  }, [term]);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSettled(false);
    setError(null);
    setForbidden(false);
    void listCategories(client, { search, status: status === 'ALL' ? '' : status, page, pageSize: PAGE_SIZE }).then((result) => {
      if (!active) return;
      setLoading(false);
      setSettled(true);
      if (result.error || !result.data) {
        const denied = result.error === 'FORBIDDEN' || result.error === 'PERMISSION_MISSING';
        setForbidden(denied);
        setError(denied ? null : message(result.error));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setSettled(true);
      setError(message(null));
      setRows([]);
      setTotal(0);
    });
    return () => {
      active = false;
    };
  }, [client, city, search, status, page, refreshToken, translate]);

  useEffect(() => {
    if (settled && !loading && !error && !forbidden && rows.length === 0 && page > 1) update({ page: page > 2 ? String(page - 1) : null });
  }, [settled, loading, error, forbidden, rows.length, page]);

  const nameOf = (row: CatalogCategory) => (french ? row.nameFr : row.nameEn) || row.nameEn || row.nameFr;
  const otherNameOf = (row: CatalogCategory) => (french ? row.nameEn : row.nameFr);
  const statusLabel = (value: string) => {
    const key = `statuses.${value}`;
    const label = translate(key);
    return label === key ? value : label;
  };

  const columns: TableColumn<CatalogCategory>[] = [
    {
      key: 'name',
      header: translate('categories.columns.name'),
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <CategoryIcon name={row.icon} className="size-4" />
          </span>
          <div className="min-w-0">
            <p className={cn(textTones.identity, 'truncate font-medium')}>{nameOf(row)}</p>
            <p className="truncate text-label text-muted-foreground">{otherNameOf(row)}</p>
            <p className="truncate text-label tabular-nums text-muted-foreground">{row.code}</p>
          </div>
        </div>
      ),
    },
    { key: 'sortOrder', header: translate('categories.columns.sortOrder'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.sortOrder} /></span> },
    { key: 'units', header: translate('categories.columns.units'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.unitTypeCount} /></span> },
    { key: 'status', header: translate('categories.columns.status'), cell: (row) => <StatusDot tone={row.active ? 'success' : 'muted'} label={statusLabel(row.active ? 'ACTIVE' : 'RETIRED')} /> },
    { key: 'updated', header: translate('categories.columns.updated'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.updatedAt, timezone)}</span> },
  ];

  const statusOptions: SelectOption[] = [
    { value: 'ALL', label: translate('allStatuses') },
    ...CATEGORY_STATUSES.map((value) => ({ value, label: statusLabel(value) })),
  ];

  return {
    rows,
    columns,
    total,
    page,
    pageSize: PAGE_SIZE,
    setPage: (value: number) => update({ page: value > 1 ? String(value) : null }),
    search,
    setSearch: setSearchInput,
    status,
    setStatus: (value: string) => update({ status: value === 'ALL' ? null : value, page: null }),
    statusOptions,
    clearFilters: () => {
      setSearchInput('');
      update({ q: null, status: null, page: null });
    },
    hasFilters: Boolean(search) || status !== 'ALL',
    loading,
    error,
    forbidden,
    notice,
    afterSave: () => {
      setNotice(translate('categories.saved'));
      setRefreshToken((value) => value + 1);
      onCatalogChanged();
    },
    labels: {
      title: translate('categories.title'),
      subtitle: translate('categories.subtitle'),
      newCategory: translate('categories.newCategory'),
      search: translate('categories.searchPlaceholder'),
      clearFilters: translate('clearFilters'),
      status: translate('categories.columns.status'),
      empty: translate('categories.empty'),
      emptyHint: translate('categories.emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
    },
  };
};

export type CategoryCatalogView = ReturnType<typeof useCategoryCatalog>;
