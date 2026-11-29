import { useEffect, useState } from 'react';
import type { SessionClient } from '@mungini/session';
import { formatCdf, createNumberFormat } from '@mungini/utils';
import { getCreditSummary } from '@/services/credits/credits.api';
import type { CreditSummary } from '@/types/credits/credits';
import type { ReservationCreditStripView } from '@/types/reservations/reservations';

type Args = {
  client: SessionClient;
  ownerId: string;
  enabled: boolean;
  refreshToken: number;
  language: string;
  translate: (key: string) => string;
};

export const useReservationCreditStrip = ({ client, ownerId, enabled, refreshToken, language, translate }: Args) => {
  const [summary, setSummary] = useState<CreditSummary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled || !ownerId) {
      setSummary(null);
      setFailed(false);
      return;
    }
    let active = true;
    setFailed(false);
    void getCreditSummary(client, ownerId).then((result) => {
      if (!active) return;
      if (result.error || !result.data) {
        setSummary(null);
        setFailed(true);
        return;
      }
      setSummary(result.data);
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, enabled, refreshToken]);

  const status = !summary ? '' : summary.enabled === false ? translate('creditDisabled') : summary.low ? translate('creditLow') : translate('creditEnabled');
  const tone: ReservationCreditStripView['tone'] = !summary ? 'success' : summary.enabled === false ? 'danger' : summary.low ? 'warning' : 'success';
  const rate = summary ? createNumberFormat(language, { style: 'percent', maximumFractionDigits: 2 }).format(summary.rateBps / 10000) : '';

  return {
    visible: enabled && summary !== null,
    balanceLabel: translate('creditBalance'),
    balance: summary ? formatCdf(summary.balance, language) : '',
    rateLabel: translate('commissionRate'),
    rate,
    status,
    tone,
    error: enabled && failed ? translate('creditError') : null,
  } satisfies ReservationCreditStripView;
};
