import { useEffect, useState } from 'react';
import { RecordNumber, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { createNumberFormat, formatCdf, formatDateTime } from '@mungini/utils';
import { textTones } from '@mungini/theme/tones';
import { useCreditLabels } from '@/hooks/assistant/useCreditLabels';
import { listCreditLedger } from '@/services/assistant/credits.api';
import { listCities } from '@/services/properties/properties.api';
import type { CreditLedgerRow } from '@/types/assistant/credits';

const PAGE_SIZE = 8;

export const useCreditLedger = (ownerId: string, reloadToken: number) => {
  const labels = useCreditLabels();
  const t = labels.translate;
  const { client, city } = useSession();
  const [rows, setRows] = useState<CreditLedgerRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => { setPage(1); }, [ownerId, city]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [client, city]);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    setLoading(true);
    setError(null);
    void listCreditLedger(client, ownerId, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      if (result.data) {
        setRows(result.data.items);
        setTotal(result.data.total);
      } else setError(labels.error(result.error));
    }).catch(() => { if (active) setError(labels.error(null)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [client, ownerId, page, city, reloadToken]);

  const number = createNumberFormat(labels.language === 'fr' ? 'fr-FR' : 'en-US');
  const signed = (value: number) => (value > 0 ? `+${number.format(value)}` : number.format(value));
  const columns: TableColumn<CreditLedgerRow>[] = [
    {
      key: 'kind',
      header: t('ledgerKind'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-medium">{t(`ledgerReasons.${row.reason}`)}</p>
          <RecordNumber value={row.recordNumber} />
          <p className="text-label tabular-nums text-muted-foreground">{formatDateTime(row.createdAt, timezone)}</p>
          {row.note ? <p className="truncate text-label text-muted-foreground">{row.note}</p> : null}
        </div>
      ),
    },
    { key: 'credits', header: t('ledgerCredits'), align: 'right', hideBelow: 'sm', cell: (row) => <span className="tabular-nums">{row.credits == null ? '-' : signed(row.credits)}</span> },
    { key: 'amount', header: t('ledgerAmount'), align: 'right', cell: (row) => <span className={`whitespace-nowrap tabular-nums ${row.amountCdf < 0 ? textTones.problem : textTones.positive}`}>{formatCdf(row.amountCdf, labels.language, 0)}</span> },
  ];

  return { t, rows, total, page, setPage, pageSize: PAGE_SIZE, loading, error, columns };
};

export type CreditLedgerView = ReturnType<typeof useCreditLedger>;
