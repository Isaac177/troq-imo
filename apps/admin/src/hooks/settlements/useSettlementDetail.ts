import { formatNumber } from '@mungini/utils';
import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import {
  maskAccountNumber,
  settlementClock,
  settlementItemLines,
  settlementKeyLabel,
  settlementMoney,
  settlementPeriod,
  settlementStateLabel,
} from '@/hooks/settlements/settlementFormat';
import { settlementMessage } from '@/hooks/settlements/settlementMessages';
import type { SettlementTranslate } from '@/hooks/settlements/useSettlementCopy';
import { getPayoutAccount, getSettlement } from '@/services/settlements/settlements.api';
import {
  SETTLEMENT_STATE_TONES,
  type PayoutAccount,
  type PayoutAccountLine,
  type SettlementDetail,
  type SettlementFact,
  type SettlementItemLine,
  type SettlementState,
} from '@/types/settlements/settlements';

type Args = { ownerId: string; settlementId: string | null; timezone: string; language: string; translate: SettlementTranslate };

export const useSettlementDetail = ({ ownerId, settlementId, timezone, language, translate }: Args) => {
  const { client, city } = useSession();
  const [detail, setDetail] = useState<SettlementDetail | null>(null);
  const [payout, setPayout] = useState<PayoutAccount | null>(null);
  const [loading, setLoading] = useState(false);
  const [payoutLoading, setPayoutLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payoutError, setPayoutError] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    setDetail(null);
    setPayout(null);
    setError(null);
    setPayoutError(false);
    if (!settlementId || !ownerId) {
      setLoading(false);
      setPayoutLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setPayoutLoading(true);
    void Promise.all([getSettlement(client, ownerId, settlementId), getPayoutAccount(client, ownerId)]).then(([detailResult, payoutResult]) => {
      if (!active) return;
      setLoading(false);
      setPayoutLoading(false);
      setPayout(payoutResult.data ?? null);
      setPayoutError(Boolean(payoutResult.error));
      if (detailResult.error || !detailResult.data) {
        setError(settlementMessage(translate, detailResult.error));
        return;
      }
      setDetail(detailResult.data);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setPayoutLoading(false);
      setError(settlementMessage(translate, null));
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, settlementId, city, refreshToken, translate]);

  const state = detail?.state ?? '';
  const facts: SettlementFact[] = detail
    ? [
      { key: 'period', label: translate('period'), value: settlementPeriod(detail.periodFrom, detail.periodTo) },
      { key: 'reservations', label: translate('reservationCount'), value: formatNumber(detail.reservationCount, language) },
      { key: 'commission', label: translate('commissionTotal'), value: settlementMoney(detail.commissionTotal, language) },
      { key: 'payment', label: translate('paymentReference'), value: detail.paymentRef || translate('notProvided') },
      ...(detail.reasonCode ? [{ key: 'reason', label: translate('reason'), value: settlementKeyLabel(translate, 'failReasons', detail.reasonCode) }] : []),
      { key: 'updated', label: translate('updated'), value: settlementClock(detail.updatedAt, timezone) },
    ]
    : [];

  const payoutLines: PayoutAccountLine[] = payout
    ? [
      { key: 'method', label: translate('payoutMethod'), value: settlementKeyLabel(translate, 'payoutMethods', payout.method) },
      { key: 'accountName', label: translate('payoutAccountName'), value: payout.accountName },
      { key: 'accountNumber', label: translate('payoutAccountNumber'), value: payout.accountNumber },
      ...(payout.provider ? [{ key: 'provider', label: translate('payoutProvider'), value: payout.provider }] : []),
      ...(payout.branch ? [{ key: 'branch', label: translate('payoutBranch'), value: payout.branch }] : []),
      { key: 'updated', label: translate('payoutUpdated'), value: settlementClock(payout.updatedAt, timezone) },
    ]
    : [];

  const items: SettlementItemLine[] = detail ? settlementItemLines(detail.items, { translate, language, timezone }) : [];
  const methodLabel = payout ? settlementKeyLabel(translate, 'payoutMethods', payout.method) : '';

  return {
    detail,
    loading,
    error,
    reload: () => setRefreshToken((value) => value + 1),
    facts,
    items,
    stateTone: SETTLEMENT_STATE_TONES[state as SettlementState] ?? 'neutral',
    stateLabel: settlementStateLabel(translate, state),
    recordNumber: detail?.recordNumber ?? '',
    payout: {
      account: payout,
      lines: payoutLines,
      loading: payoutLoading,
      error: payoutError,
      missing: !payoutLoading && !payoutError && payout === null,
      methodLabel,
      accountName: payout?.accountName ?? '',
      maskedNumber: payout ? maskAccountNumber(payout.accountNumber) : '',
    },
    canApprove: state === 'PENDING',
    canPay: state === 'APPROVED',
    canFail: state === 'PENDING' || state === 'APPROVED',
    labels: {
      title: translate('detailTitle'),
      close: translate('close'),
      error: translate('detailError'),
      items: translate('items'),
      itemsEmpty: translate('itemsEmpty'),
      itemReference: translate('itemReference'),
      itemRate: translate('itemRate'),
      itemBase: translate('itemBase'),
      itemCommission: translate('itemCommission'),
      itemEarned: translate('itemEarned'),
      payoutTitle: translate('payoutTitle'),
      payoutMissing: translate('payoutMissing'),
      payoutError: translate('payoutError'),
    },
  };
};

export type SettlementDetailView = ReturnType<typeof useSettlementDetail>;
