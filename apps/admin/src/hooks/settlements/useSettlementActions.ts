import { useState } from 'react';
import { useSession } from '@mungini/session';
import { settlementMessage } from '@/hooks/settlements/settlementMessages';
import type { SettlementTranslate } from '@/hooks/settlements/useSettlementCopy';
import { approveSettlement, failSettlement, paySettlement } from '@/services/settlements/settlements.api';
import { FAIL_REASON_CODES, type FailReasonCode, type SettlementAction, type SettlementDetail } from '@/types/settlements/settlements';

type PayoutSummary = { methodLabel: string; accountName: string; maskedNumber: string } | null;

type Args = { ownerId: string; detail: SettlementDetail | null; payout: PayoutSummary; translate: SettlementTranslate; onDone: () => void };

export const useSettlementActions = ({ ownerId, detail, payout, translate, onDone }: Args) => {
  const { client } = useSession();
  const [action, setAction] = useState<SettlementAction | null>(null);
  const [paymentRef, setPaymentRef] = useState('');
  const [reasonCode, setReasonCode] = useState<FailReasonCode>('PAYMENT_REJECTED');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const request = (next: SettlementAction) => {
    setAction(next);
    setPaymentRef('');
    setReasonCode('PAYMENT_REJECTED');
    setError(null);
    setNotice(null);
  };

  const close = () => {
    if (!busy) setAction(null);
  };

  const onOpenChange = (next: boolean) => {
    if (!next) close();
  };

  const submit = async () => {
    if (!detail || !ownerId || !action) return;
    setBusy(true);
    setError(null);
    const result = action === 'approve'
      ? await approveSettlement(client, ownerId, detail.id, detail.version)
      : action === 'pay'
        ? await paySettlement(client, ownerId, detail.id, detail.version, paymentRef.trim())
        : await failSettlement(client, ownerId, detail.id, detail.version, reasonCode);
    setBusy(false);
    if (result.error || !result.data) {
      setError(settlementMessage(translate, result.error));
      return;
    }
    setAction(null);
    setNotice(translate(`notices.${action}`));
    onDone();
  };

  const current = action ?? 'approve';

  return {
    open: action !== null,
    action,
    request,
    close,
    onOpenChange,
    submit,
    busy,
    error,
    notice,
    paymentRef,
    setPaymentRef,
    reasonCode,
    setReasonCode: (value: string) => setReasonCode(value as FailReasonCode),
    reasonOptions: FAIL_REASON_CODES.map((value) => ({ value, label: translate(`failReasons.${value}`) })),
    canSubmit: action !== 'pay' || paymentRef.trim().length > 0,
    destructive: action === 'fail',
    payout,
    labels: {
      approve: translate('actions.approve'),
      pay: translate('actions.pay'),
      fail: translate('actions.fail'),
      confirm: translate('actions.confirm'),
      cancel: translate('actions.cancel'),
      paymentRef: translate('actions.paymentRef'),
      paymentRefHint: translate('actions.paymentRefHint'),
      reason: translate('actions.reason'),
      payoutTo: translate('actions.payoutTo'),
      payoutMissing: translate('payoutMissing'),
      title: translate(`actions.${current}Title`),
      description: translate(`actions.${current}Body`),
    },
  };
};

export type SettlementActions = ReturnType<typeof useSettlementActions>;
