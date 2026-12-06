import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { useTrashLabels } from '@/hooks/trash/useTrashLabels';
import { runCleanup, scanCleanup } from '@/services/trash/trash.api';
import type { CleanupScan, PurgeReport } from '@/types/trash/trash';

const DEFAULT_PREFIX = 'seed-';

export const useDataCleanup = () => {
  const labels = useTrashLabels();
  const t = labels.t;
  const { client, city, can } = useSession();
  const allowed = can('data.purge');
  const [prefix, setPrefix] = useState(DEFAULT_PREFIX);
  const [scan, setScan] = useState<CleanupScan | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [report, setReport] = useState<PurgeReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (value: string) => {
    setLoading(true);
    setError(null);
    setReport(null);
    const result = await scanCleanup(client, value.trim()).catch(() => null);
    setLoading(false);
    if (!result?.data) {
      setError(labels.error(result?.error ?? null));
      setScan(null);
      return;
    }
    setScan(result.data);
    setSelected((current) => current.filter((code) => result.data?.targets.some((target) => target.code === code && target.matching > 0)));
  }, [client, city]);

  useEffect(() => {
    if (allowed) void load(DEFAULT_PREFIX);
  }, [allowed, load]);

  const toggle = (code: string) => {
    setReport(null);
    setSelected((current) => (current.includes(code) ? current.filter((item) => item !== code) : [...current, code]));
  };

  const preview = async () => {
    setBusy(true);
    setError(null);
    const result = await runCleanup(client, prefix.trim(), selected, true).catch(() => null);
    setBusy(false);
    if (!result?.data) {
      setError(labels.error(result?.error ?? null));
      return;
    }
    setReport(result.data);
  };

  const run = async () => {
    setBusy(true);
    const result = await runCleanup(client, prefix.trim(), selected, false).catch(() => null);
    setBusy(false);
    setConfirming(false);
    if (!result?.data) {
      setError(labels.error(result?.error ?? null));
      return;
    }
    toast({ title: t('cleanup.done', { count: result.data.total }), tone: 'success' });
    setSelected([]);
    await load(prefix);
  };

  return {
    t, allowed, prefix, setPrefix, scan, selected, toggle, report, loading, busy, error, confirming, setConfirming,
    rescan: () => void load(prefix), preview: () => void preview(), run: () => void run(), canPreview: selected.length > 0 && !busy,
  };
};

export type DataCleanupView = ReturnType<typeof useDataCleanup>;
