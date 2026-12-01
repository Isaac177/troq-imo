import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { listPropertyRevisions } from '@/services/properties/properties.api';
import type { PropertyRevision } from '@/types/properties/properties';

const PAGE_SIZE = 5;

export const usePropertyRevisions = (propertyId: string, timezone: string) => {
  const { t } = useTranslation('adminProperties');
  const translate = t as unknown as (key: string) => string;
  const { client } = useSession();
  const [rows, setRows] = useState<PropertyRevision[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void listPropertyRevisions(client, propertyId, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      setRows(result.data?.items ?? []);
      setTotal(result.data?.total ?? 0);
    });
    return () => {
      active = false;
    };
  }, [client, propertyId, page]);

  const statusLabel = (code: string) => {
    const key = `revisionStatuses.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  const date = (value: string | null | undefined) => (value ? formatDateTime(value, timezone) : '-');

  const columns: TableColumn<PropertyRevision>[] = [
    { key: 'number', header: translate('revisionNumber'), cell: (row) => <span className="tabular-nums">#<Num value={row.revisionNumber} /></span> },
    { key: 'status', header: translate('revisionStatus'), cell: (row) => <StatusDot tone={statusToneFor(row.reviewStatus)} label={statusLabel(row.reviewStatus)} /> },
    { key: 'submitted', header: translate('submittedAt'), hideBelow: 'sm', cell: (row) => <span className="whitespace-nowrap tabular-nums">{date(row.submittedAt)}</span> },
    { key: 'reviewed', header: translate('reviewedAt'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{date(row.reviewedAt)}</span> },
    { key: 'updated', header: translate('updatedAt'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{date(row.updatedAt)}</span> },
  ];
  return { rows, total, page, setPage, pageSize: PAGE_SIZE, loading, columns, labels: { title: translate('revisionsTitle'), empty: translate('revisionsEmpty') } };
};
