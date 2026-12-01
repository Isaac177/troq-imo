import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { statusToneFor } from '@mungini/theme/tones';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { RecordNumber, Thumbnail, useDebouncedValue, type TableColumn, StatusDot } from '@mungini/ui-web';
import { usePropertyThumbs } from '@/hooks/properties/usePropertyThumbs';
import { listProperties } from '@/services/properties/properties.api';
import type { AdminProperty } from '@/types/properties/properties';

const PAGE_SIZE = 10;

export const useAdminProperties = () => {
  const { t, i18n } = useTranslation('adminProperties');
  const translate = t as unknown as (key: string) => string;
  const { client, city } = useSession();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const term = useDebouncedValue(search, 250);
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AdminProperty[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const french = i18n.language.startsWith('fr');
  const thumb = usePropertyThumbs(rows);

  useEffect(() => {
    setPage(1);
  }, [term, status, city]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void listProperties(client, status === 'all' ? '' : status, term, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(translate('error'));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    });
    return () => {
      active = false;
    };
  }, [client, city, status, term, page, translate, reloadKey]);

  const name = (row: AdminProperty) => (french ? row.nameFr : row.nameEn) || row.nameEn || row.nameFr;
  const statusLabel = (value: string) => {
    const key = `statuses.${value}`;
    const label = translate(key);
    return label === key ? value : label;
  };
  const columns: TableColumn<AdminProperty>[] = [
    {
      key: 'photo',
      header: translate('photos'),
      headerHidden: true,
      width: 64,
      cell: (row) => <Thumbnail src={thumb(row)} alt={name(row)} />,
    },
    {
      key: 'property',
      header: translate('property'),
      className: 'max-w-0',
      cell: (row) => (
        <div className="min-w-0">
          <p className={cn(textTones.identity, 'truncate font-medium')}>{name(row)}</p>
          <p className="truncate text-label text-muted-foreground">{row.ownerName} · {row.neighborhood}</p>
          <RecordNumber value={row.recordNumber} />
          <p className="text-label text-muted-foreground sm:hidden">{statusLabel(row.status)}</p>
        </div>
      ),
    },
    { key: 'status', header: translate('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={statusToneFor(row.status)} label={statusLabel(row.status)} /> },
    { key: 'revisions', header: translate('openRevisions'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.openRevisions} /></span> },
    { key: 'units', header: translate('unitTypes'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums"><Num value={row.unitTypeCount} /> / <Num value={row.unitCount} /></span> },
    { key: 'city', header: translate('city'), hideBelow: 'sm', cell: (row) => row.city },
  ];

  return {
    reload: () => setReloadKey((value) => value + 1),
    errorText: () => translate('error'),
    reasonOptions: ['SAFETY_CONCERN', 'POLICY_VIOLATION', 'OPERATOR_REQUEST', 'OTHER'].map((value) => ({ value, label: translate(`reasons.${value}`) })),
    search, setSearch, status, setStatus, page, setPage, pageSize: PAGE_SIZE, rows, total, loading, error, notice, columns,
    open: (row: AdminProperty) => navigate(`/properties/${encodeURIComponent(row.id)}`),
    statusLabel,
    name,
    statusOptions: [
      { value: 'all', label: translate('allStatuses') },
      ...['DRAFT', 'APPROVED', 'PUBLISHED', 'PAUSED', 'SUSPENDED', 'ARCHIVED'].map((value) => ({ value, label: translate(`statuses.${value}`) })),
    ],
    labels: {
      title: translate('title'), subtitle: translate('subtitle'), search: translate('search'), status: translate('status'),
      empty: translate('empty'), error: translate('error'),
    },
  };
};

export type AdminPropertiesView = ReturnType<typeof useAdminProperties>;
