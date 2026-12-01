import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatCdf, formatDateTime, formatDay, formatIsoDay, formatNumber } from '@mungini/utils';
import { useCityTimezone } from '@/hooks/cases/useCityTimezone';
import { getSettlement } from '@/services/settlements/settlements.api';
import {
  SETTLEMENT_STATES,
  SETTLEMENT_STATE_TONES,
  type SettlementDetail,
  type SettlementItemLine,
  type SettlementState,
} from '@/types/settlements/settlements';

const NAMESPACE = 'ownerSettlements';
const KNOWN_ERRORS = ['FORBIDDEN', 'OWNER_REQUIRED', 'OWNER_NOT_FOUND', 'SETTLEMENT_NOT_FOUND'];

export const useSettlementDetail = (settlementId: string | null, ownerId: string) => {
  const { t, i18n } = useTranslation();
  const translateRaw = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const translate = useCallback((key: string, options?: Record<string, unknown>) => translateRaw(key, { ...options, ns: NAMESPACE }), [translateRaw]);
  const { client } = useSession();
  const timezone = useCityTimezone();
  const [detail, setDetail] = useState<SettlementDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDetail(null);
    setError('');
    if (!settlementId || !ownerId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    void getSettlement(client, ownerId, settlementId).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(KNOWN_ERRORS.includes(result.error ?? '') ? translate(`errors.${result.error}`) : translate('detailError'));
        return;
      }
      setDetail(result.data);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setError(translate('detailError'));
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, settlementId, translate]);

  const items: SettlementItemLine[] = useMemo(() => (detail ? detail.items.map((item) => ({
    id: item.id,
    reference: item.reservationReference ?? translate('unavailableReference'),
    referenceMissing: !item.reservationReference,
    rateText: `${formatNumber(item.rateBps / 100, i18n.language, 2)}%`,
    baseText: formatCdf(item.baseAmount, i18n.language),
    commissionText: formatCdf(item.commissionAmount, i18n.language),
    earnedText: formatDay(item.earnedAt, timezone),
  })) : []), [detail, i18n.language, timezone, translate]);

  const stateLabel = (value: string) => (SETTLEMENT_STATES.includes(value as SettlementState) ? translate(`states.${value}`) : value);

  return {
    detail,
    loading,
    error,
    items,
    stateTone: SETTLEMENT_STATE_TONES[detail?.state ?? ''] ?? 'neutral',
    stateLabel: stateLabel(detail?.state ?? ''),
    periodText: detail ? `${formatIsoDay(detail.periodFrom)} – ${formatIsoDay(detail.periodTo)}` : '',
    commissionText: detail ? formatCdf(detail.commissionTotal, i18n.language) : '',
    updatedText: detail ? formatDateTime(detail.updatedAt, timezone) : '',
    labels: {
      detailTitle: translate('detailTitle'),
      recordNumber: translate('recordNumber'),
      state: translate('state'),
      period: translate('period'),
      reservationCount: translate('reservationCount'),
      commissionTotal: translate('commissionTotal'),
      paymentReference: translate('paymentReference'),
      updated: translate('updated'),
      items: translate('items'),
      itemsEmpty: translate('itemsEmpty'),
      itemRate: translate('itemRate'),
      itemBase: translate('itemBase'),
      itemEarned: translate('itemEarned'),
      close: translate('close'),
    },
  };
};

export type SettlementDetailView = ReturnType<typeof useSettlementDetail>;
