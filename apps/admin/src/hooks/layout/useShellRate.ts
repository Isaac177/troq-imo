import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { getUsdRate, setUsdRate } from '@/services/currency/rate.api';

export const useShellRate = () => {
  const { client, can } = useSession();
  const { t } = useTranslation('admin');
  const translate = t as unknown as (key: string) => string;
  const [saved, setSaved] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const allowed = can('plans.manage');

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    void getUsdRate(client).then((value) => {
      if (!active) return;
      setSaved(value);
      setText(value === null ? '' : String(value));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, allowed]);

  const commit = useCallback(async () => {
    const value = Number(text);
    if (!Number.isFinite(value) || value <= 0) {
      setFailed(text !== '');
      setText(saved === null ? '' : String(saved));
      return;
    }
    if (value === saved) return;
    setBusy(true);
    setFailed(false);
    const result = await setUsdRate(client, value);
    setBusy(false);
    if (result.error || result.value === null) {
      setFailed(true);
      setText(saved === null ? '' : String(saved));
      return;
    }
    setSaved(result.value);
    setText(String(result.value));
  }, [client, text, saved]);

  return {
    allowed,
    text,
    busy,
    failed,
    label: translate('usdRate'),
    hint: failed ? translate('usdRateFailed') : translate('usdRateHint'),
    change: (next: string) => setText(next.replace(',', '.').replace(/[^0-9.]/g, '')),
    commit,
  };
};
