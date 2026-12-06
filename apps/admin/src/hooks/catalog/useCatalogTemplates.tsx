import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { StatusDot, useDebouncedValue, type SelectOption, type TableColumn } from '@mungini/ui-web';
import { formatCdf, formatDateTime } from '@mungini/utils';
import { listTemplates } from '@/services/catalog/catalog.api';
import { useCatalogError } from './useCatalogError';
import { pageNumber, useCatalogParams } from './useCatalogParams';
import { TEMPLATE_STATUSES, type CatalogTemplate } from '@/types/catalog/catalog';
import NameCell from '@/components/table/NameCell';

const PAGE_SIZE = 10;

type Options = {
  timezone: string;
  ownerNameOf: (ownerId: string) => string;
  categoryNameOf: (code: string) => string;
  ownerFilterOptions: SelectOption[];
  categoryFilterOptions: SelectOption[];
};

export const useCatalogTemplates = ({ timezone, ownerNameOf, categoryNameOf, ownerFilterOptions, categoryFilterOptions }: Options) => {
  const { t, i18n } = useTranslation('adminCatalog');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const message = useCatalogError();
  const { client, city } = useSession();
  const { params, update } = useCatalogParams();
  const search = params.get('q') ?? '';
  const statusParam = params.get('status') ?? 'ALL';
  const status = (TEMPLATE_STATUSES as readonly string[]).includes(statusParam) ? statusParam : 'ALL';
  const categoryCode = params.get('category') ?? 'ALL';
  const ownerId = params.get('owner') ?? 'ALL';
  const page = pageNumber(params.get('page'));
  const [searchInput, setSearchInput] = useState(search);
  const term = useDebouncedValue(searchInput, 250);
  const [rows, setRows] = useState<CatalogTemplate[]>([]);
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
    void listTemplates(client, {
      ownerId: ownerId === 'ALL' ? '' : ownerId,
      search,
      status: status === 'ALL' ? '' : status,
      categoryCode: categoryCode === 'ALL' ? '' : categoryCode,
      page,
      pageSize: PAGE_SIZE,
    }).then((result) => {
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
  }, [client, city, search, status, categoryCode, ownerId, page, refreshToken, translate]);

  useEffect(() => {
    if (settled && !loading && !error && !forbidden && rows.length === 0 && page > 1) update({ page: page > 2 ? String(page - 1) : null });
  }, [settled, loading, error, forbidden, rows.length, page]);

  const nameOf = (row: CatalogTemplate) => (french ? row.nameFr : row.nameEn) || row.nameEn || row.nameFr;
  const otherNameOf = (row: CatalogTemplate) => (french ? row.nameEn : row.nameFr);
  const statusLabel = (value: string) => {
    const key = `statuses.${value}`;
    const label = translate(key);
    return label === key ? value : label;
  };
  const modelLabel = (value: string) => {
    const key = `inventoryModels.${value}`;
    const label = translate(key);
    return label === key ? value : label;
  };
  const cover = (row: CatalogTemplate) => (
    row.coverUrl
      ? <img src={row.coverUrl} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
      : <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><ImageOff className="size-4" aria-hidden="true" /></span>
  );

  const columns: TableColumn<CatalogTemplate>[] = [
    {
      key: 'name',
      header: translate('templates.columns.name'),
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-2">
          {cover(row)}
          <div className="min-w-0">
            <p className={cn(textTones.identity, 'truncate font-medium')}>{nameOf(row)}</p>
            <p className="truncate text-label text-muted-foreground">{otherNameOf(row)}</p>
            <p className="truncate text-label text-muted-foreground sm:hidden">{ownerNameOf(row.ownerId)}</p>
          </div>
        </div>
      ),
    },
    { key: 'owner', header: translate('templates.columns.owner'), hideBelow: 'sm', cell: (row) => <NameCell name={ownerNameOf(row.ownerId)} ownerId={row.ownerId} className="font-normal" /> },
    { key: 'category', header: translate('templates.columns.category'), hideBelow: 'sm', cell: (row) => categoryNameOf(row.categoryCode) },
    { key: 'model', header: translate('templates.columns.model'), hideBelow: 'md', cell: (row) => modelLabel(row.inventoryModel) },
    { key: 'capacity', header: translate('templates.columns.capacity'), hideBelow: 'md', cell: (row) => translate('templates.capacity', { adults: row.maxAdults, children: row.maxChildren }) },
    { key: 'images', header: translate('templates.columns.images'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.imageCount} /></span> },
    { key: 'amount', header: translate('templates.columns.amount'), align: 'right', cell: (row) => <span className="tabular-nums">{formatCdf(row.baseNightlyAmount, i18n.language)}</span> },
    { key: 'status', header: translate('templates.columns.status'), cell: (row) => <StatusDot tone={row.status === 'ARCHIVED' ? 'muted' : 'success'} label={statusLabel(row.status)} /> },
    { key: 'updated', header: translate('templates.columns.updated'), hideBelow: 'lg', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.updatedAt, timezone)}</span> },
  ];

  const statusOptions: SelectOption[] = [
    { value: 'ALL', label: translate('allStatuses') },
    ...TEMPLATE_STATUSES.map((value) => ({ value, label: statusLabel(value) })),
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
    categoryCode,
    setCategory: (value: string) => update({ category: value === 'ALL' ? null : value, page: null }),
    ownerId,
    setOwner: (value: string) => update({ owner: value === 'ALL' ? null : value, page: null }),
    statusOptions,
    ownerFilterOptions,
    categoryFilterOptions,
    clearFilters: () => {
      setSearchInput('');
      update({ q: null, status: null, category: null, owner: null, page: null });
    },
    hasFilters: Boolean(search) || status !== 'ALL' || categoryCode !== 'ALL' || ownerId !== 'ALL',
    loading,
    error,
    forbidden,
    notice,
    reload: () => setRefreshToken((value) => value + 1),
    afterSave: () => {
      setNotice(translate('templates.saved'));
      setRefreshToken((value) => value + 1);
    },
    labels: {
      title: translate('templates.title'),
      subtitle: translate('templates.subtitle'),
      newTemplate: translate('templates.newTemplate'),
      search: translate('templates.searchPlaceholder'),
      clearFilters: translate('clearFilters'),
      status: translate('templates.columns.status'),
      category: translate('templates.columns.category'),
      owner: translate('templates.columns.owner'),
      empty: translate('templates.empty'),
      emptyHint: translate('templates.emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
    },
  };
};

export type CatalogTemplatesView = ReturnType<typeof useCatalogTemplates>;
