import { useState } from 'react';
import { useSession } from '@mungini/session';
import { useAssistantCreditLabels } from '@/hooks/assistantCredits/useAssistantCreditLabels';
import { listCreditMovements, listPaymentPurchases } from '@/services/assistantCredits/payments.api';
import type { PaymentFilters } from '@/types/assistantCredits/payments';
import { downloadCsv } from '@/utils/reservations/reservationsCsv';
import { buildMovementsCsv, buildPurchasesCsv, paymentsCsvFilename } from '@/utils/assistantCredits/paymentsCsv';

const EXPORT_PAGE_SIZE = 100;

const collect = async <T,>(fetchPage: (page: number) => Promise<{ items: T[]; total: number } | null>): Promise<T[] | null> => {
  const all: T[] = [];
  let page = 1;
  let matching = Number.POSITIVE_INFINITY;
  while (all.length < matching) {
    const result = await fetchPage(page);
    if (!result) return null;
    matching = result.total;
    if (result.items.length === 0) break;
    all.push(...result.items);
    page += 1;
  }
  return all;
};

export const usePaymentsExport = (tab: string, filters: PaymentFilters, status: string, kind: string) => {
  const labels = useAssistantCreditLabels();
  const t = labels.t;
  const { client } = useSession();
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const run = async () => {
    setExporting(true);
    setMessage(null);
    setFailed(false);
    try {
      if (tab === 'payments') {
        const rows = await collect(async (page) => (await listPaymentPurchases(client, filters, status === 'all' ? '' : status, page, EXPORT_PAGE_SIZE)).data);
        if (!rows) throw new Error('export');
        const headers = ['recordNumber', 'owner', 'provider', 'phone', 'credits', 'charged', 'currency', 'status', 'reference', 'date'].map((key) => t(`csv.${key}`));
        downloadCsv(buildPurchasesCsv(rows, headers, labels.provider, labels.status), paymentsCsvFilename('payments'));
        setMessage(t('exported').replace('{count}', String(rows.length)));
      } else {
        const rows = await collect(async (page) => (await listCreditMovements(client, filters, kind === 'all' ? '' : kind, page, EXPORT_PAGE_SIZE)).data);
        if (!rows) throw new Error('export');
        const headers = ['recordNumber', 'owner', 'movement', 'credits', 'amount', 'note', 'date'].map((key) => t(`csv.${key}`));
        downloadCsv(buildMovementsCsv(rows, headers, (code) => t(`kinds.${code}`)), paymentsCsvFilename('movements'));
        setMessage(t('exported').replace('{count}', String(rows.length)));
      }
    } catch {
      setFailed(true);
      setMessage(t('exportError'));
    } finally {
      setExporting(false);
    }
  };

  return { exporting, message, failed, run, label: t('export') };
};
