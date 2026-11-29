import { useCallback, useEffect, useState } from 'react';
import { StatusDot, useDebouncedValue, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { createNumberFormat, formatCdf } from '@mungini/utils';
import { useAssistantPricingLabels } from '@/hooks/assistantPricing/useAssistantPricingLabels';
import { listAssistantTerms, saveAssistantTerms } from '@/services/assistantCredits/pricing.api';
import type { AssistantOwnerTerms } from '@/types/assistantCredits/assistantCredits';

const PAGE_SIZE = 10;

export const useBusinessTerms = (platformPrice: number | null) => {
  const labels = useAssistantPricingLabels();
  const t = labels.t;
  const { client, can, city } = useSession();
  const allowed = can('plans.manage');
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AssistantOwnerTerms[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<AssistantOwnerTerms | null>(null);
  const [priceText, setPriceText] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => { setPage(1); }, [q, city]);

  const load = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError(null);
    try {
      const result = await listAssistantTerms(client, q, page, PAGE_SIZE);
      if (!result.data) {
        setError(labels.error(result.error));
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    } catch {
      setError(labels.error(null));
    } finally {
      setLoading(false);
    }
  }, [client, allowed, q, page, city, reload]);

  useEffect(() => { void load(); }, [load]);

  const language = labels.language;
  const number = createNumberFormat(language === 'fr' ? 'fr-FR' : 'en-US');
  const money = (value: number) => formatCdf(value, language, 0);
  const priceText_ = (row: AssistantOwnerTerms) => (row.ownPriceCdf ? money(row.ownPriceCdf) : platformPrice ? `${t('platformPrice')} (${money(platformPrice)})` : t('platformPrice'));

  const columns: TableColumn<AssistantOwnerTerms>[] = [
    {
      key: 'owner', header: t('business'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.ownerName}</p>
          <div className="text-label sm:hidden"><StatusDot tone={row.assistantEnabled ? 'success' : 'danger'} label={t(row.assistantEnabled ? 'assistantOn' : 'assistantOff')} /></div>
        </div>
      ),
    },
    { key: 'price', header: t('ownPrice'), align: 'right', cell: (row) => <span className="whitespace-nowrap tabular-nums">{priceText_(row)}</span> },
    { key: 'assistant', header: t('assistant'), hideBelow: 'sm', cell: (row) => <StatusDot tone={row.assistantEnabled ? 'success' : 'danger'} label={t(row.assistantEnabled ? 'assistantOn' : 'assistantOff')} /> },
    { key: 'balance', header: t('balance'), hideBelow: 'md', align: 'right', cell: (row) => <span className="whitespace-nowrap tabular-nums">{money(row.balanceCdf)}</span> },
  ];

  const submit = async () => {
    if (!selected) return;
    setBusy(true);
    setFormError(null);
    try {
      const price = priceText.trim() ? Number(priceText) : null;
      const result = await saveAssistantTerms(client, selected.ownerId, { cdfPerCredit: price, assistantEnabled: enabled, reason: reason.trim() || null });
      if (result.error) {
        setFormError(labels.error(result.error));
        return;
      }
      setSelected(null);
      setNotice(t('termsSaved'));
      setReload((value) => value + 1);
    } catch {
      setFormError(labels.error(null));
    } finally {
      setBusy(false);
    }
  };

  return {
    labels, t, visible: allowed, search, setSearch, rows, total, page, setPage, pageSize: PAGE_SIZE, loading, error, notice, columns, selected,
    open: (row: AssistantOwnerTerms) => {
      setSelected(row);
      setPriceText(row.ownPriceCdf ? String(row.ownPriceCdf) : '');
      setEnabled(row.assistantEnabled);
      setReason('');
      setFormError(null);
    },
    close: () => setSelected(null),
    priceText, setPriceText, enabled, setEnabled, reason, setReason, busy, formError, submit,
    platformHint: platformPrice ? `${t('platformPrice')}: ${money(platformPrice)}` : '',
    balanceText: selected ? `${t('balance')}: ${number.format(selected.balanceCdf)} CDF` : '',
  };
};

export type BusinessTermsView = ReturnType<typeof useBusinessTerms>;
