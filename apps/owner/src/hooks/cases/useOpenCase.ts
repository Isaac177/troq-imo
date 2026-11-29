import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { listReservationChoices, openCase } from '@/services/cases/cases.api';
import { OWNER_CASE_TYPES, type CaseOption, type OwnerCaseType } from '@/types/cases/cases';

const KNOWN_ERRORS = [
  'RESERVATION_NOT_FOUND',
  'OWNER_NOT_FOUND',
  'OWNER_REQUIRED',
  'CASE_OWNER_MISMATCH',
  'CASE_OWNER_REQUIRED',
  'CASE_RESERVATION_REQUIRED',
  'CASE_TYPE_NOT_ALLOWED',
  'CASE_TYPE_NEEDS_PAYMENT_RULES',
  'CASE_REASON_REQUIRED',
  'CASE_REASON_TOO_LONG',
  'CLAIM_AMOUNT_REQUIRED',
  'CLAIM_AMOUNT_INVALID',
  'CLAIM_AMOUNT_TOO_HIGH',
  'CLAIM_BEFORE_CHECKOUT',
  'CLAIM_WINDOW_CLOSED',
  'DAMAGE_CLAIM_NEEDS_CHECKOUT',
  'FORBIDDEN',
];

const NAMESPACE = 'ownerCases';
const DEFAULT_CASE_TYPE: OwnerCaseType = 'OPERATOR_COMPLAINT';

type Options = {
  ownerId: string;
  canWrite: boolean;
  onOpened: () => void;
};

export const useOpenCase = ({ ownerId, canWrite, onOpened }: Options) => {
  const { t, i18n } = useTranslation();
  const translateRaw = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const translate = useCallback((key: string, options?: Record<string, unknown>) => translateRaw(key, { ...options, ns: NAMESPACE }), [translateRaw]);
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [caseType, setCaseType] = useState<OwnerCaseType>(DEFAULT_CASE_TYPE);
  const [reservationId, setReservationId] = useState('');
  const [reason, setReason] = useState('');
  const [claimAmount, setClaimAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [reservations, setReservations] = useState<CaseOption[]>([]);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [reservationsError, setReservationsError] = useState('');
  const locale = i18n.language.startsWith('fr') ? 'fr' : 'en';

  const message = (code: string | null) => (code && KNOWN_ERRORS.includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));

  useEffect(() => {
    if (!open || !ownerId) return;
    let active = true;
    setLoadingReservations(true);
    setReservationsError('');
    void listReservationChoices(client, ownerId, locale).then((result) => {
      if (!active) return;
      setLoadingReservations(false);
      if (result.error || !result.data) {
        setReservations([]);
        setReservationsError(message(result.error));
        return;
      }
      setReservations(result.data);
    }).catch(() => {
      if (!active) return;
      setLoadingReservations(false);
      setReservations([]);
      setReservationsError(translate('error'));
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, open, locale, translate]);

  const openDialog = () => {
    if (!canWrite || !ownerId) return;
    setCaseType(DEFAULT_CASE_TYPE);
    setReservationId('');
    setReason('');
    setClaimAmount('');
    setFormError('');
    setReservations([]);
    setReservationsError('');
    setOpen(true);
  };

  const onOpenChange = (next: boolean) => {
    if (!next && busy) return;
    setOpen(next);
  };

  const close = () => {
    if (busy) return;
    setOpen(false);
  };

  const submit = async () => {
    if (!ownerId || !reservationId || reason.trim().length === 0) return;
    if (caseType === 'DAMAGE_CLAIM' && !(Number(claimAmount) > 0)) {
      setFormError(translate('errors.CLAIM_AMOUNT_INVALID'));
      return;
    }
    setBusy(true);
    setFormError('');
    const result = await openCase(client, {
      caseType,
      ownerId,
      reservationId,
      reason: reason.trim(),
      ...(caseType === 'DAMAGE_CLAIM' ? { claimAmount } : {}),
    });
    setBusy(false);
    if (result.error || !result.data) {
      setFormError(message(result.error));
      return;
    }
    setOpen(false);
    onOpened();
  };

  const canSubmit = Boolean(ownerId) && Boolean(reservationId) && reason.trim().length > 0
    && (caseType !== 'DAMAGE_CLAIM' || Number(claimAmount) > 0)
    && !busy;

  return {
    open,
    openDialog,
    onOpenChange,
    close,
    caseType,
    selectCaseType: (value: string) => setCaseType(OWNER_CASE_TYPES.includes(value as OwnerCaseType) ? (value as OwnerCaseType) : DEFAULT_CASE_TYPE),
    reservationId,
    setReservationId,
    reason,
    setReason,
    claimAmount,
    setClaimAmount,
    busy,
    formError,
    canSubmit,
    submit,
    reservationOptions: reservations,
    loadingReservations,
    reservationsError,
    typeOptions: OWNER_CASE_TYPES.map((value) => ({ value, label: translate(`types.${value}`) })),
    labels: {
      title: translate('openTitle'),
      description: translate('openHelp'),
      reservation: translate('reservation'),
      selectReservation: translate('selectReservation'),
      searchReservation: translate('searchReservation'),
      noReservations: translate('noReservations'),
      caseType: translate('caseType'),
      reason: translate('reasonLabel'),
      reasonPlaceholder: translate('reasonPlaceholder'),
      claimAmount: translate('claimAmount'),
      claimAmountHint: translate('claimAmountHint'),
      amountPlaceholder: translate('amountPlaceholder'),
      submit: translate('openCase'),
      cancel: translate('dismiss'),
    },
  };
};

export type OpenCaseView = ReturnType<typeof useOpenCase>;
