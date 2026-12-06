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
import NameCell from '@/components/table/NameCell';
import { cell, clip } from '@/utils/table/compact';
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
    { key: 'photo', header: translate('photos'), headerHidden: true, width: 64, className: 'py-1', cell: (row) => <Thumbnail src={thumb(row)} alt={name(row)} /> },
    { key: 'record', header: translate('recordNumber'), className: cell, cell: (row) => <RecordNumber value={row.recordNumber} /> },
    { key: 'property', header: translate('property'), className: clip('max-w-[220px]'), cell: (row) => <span className={cn(textTones.identity, 'font-medium')}>{name(row)}</span> },
    { key: 'owner', header: translate('owner'), hideBelow: 'sm', className: clip('max-w-[160px]'), cell: (row) => <NameCell name={row.ownerName} src={row.ownerLogoUrl} className="font-normal" /> },
    { key: 'neighborhood', header: translate('neighborhood'), hideBelow: 'lg', className: clip('max-w-[140px]'), cell: (row) => <span className="text-muted-foreground">{row.neighborhood}</span> },
    { key: 'city', header: translate('city'), hideBelow: 'md', className: cell, cell: (row) => row.city },
    { key: 'status', header: translate('status'), className: cell, cell: (row) => <StatusDot tone={statusToneFor(row.status)} label={statusLabel(row.status)} /> },
    { key: 'revisions', header: translate('openRevisions'), align: 'right', hideBelow: 'sm', className: cell, cell: (row) => <span className="tabular-nums"><Num value={row.openRevisions} /></span> },
    { key: 'units', header: translate('unitTypes'), align: 'right', hideBelow: 'md', className: cell, cell: (row) => <span className="tabular-nums"><Num value={row.unitTypeCount} /> / <Num value={row.unitCount} /></span> },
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
