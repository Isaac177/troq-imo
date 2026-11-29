import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useCallback, useEffect, useState } from 'react';
import { Button, StatusDot, type TableColumn } from '@mungini/ui-web';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatCdf, formatDateTime, formatDay, formatNumber } from '@mungini/utils';
import { cancelPayment, getQuota, listPayments, listPlans, requestPayment } from '@/services/plans/plans.api';
import { listCities } from '@/services/credits/credits.api';
import type { PlanPayment, PlanSummary, QuotaSummary } from '@/types/plans/plans';

const PAGE_SIZE = 10;
const TONES = { PENDING: 'warning', APPROVED: 'success', REJECTED: 'danger', CANCELLED: 'muted' } as const;

export type OwnerPlanView = ReturnType<typeof useOwnerPlan>;

export const useOwnerPlan = () => {
  const { t, i18n } = useTranslation('ownerPlans');
  const { t: th } = useTranslation('owner');
  const translate = t as unknown as (key: string) => string;
  const translateOwner = th as unknown as (key: string) => string;
  const { session, client, city } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [quota, setQuota] = useState<QuotaSummary | null>(null);
  const [plans, setPlans] = useState<PlanSummary[]>([]);
  const [plansTotal, setPlansTotal] = useState(0);
  const [plansPage, setPlansPage] = useState(1);
  const [payments, setPayments] = useState<PlanPayment[]>([]);
  const [paymentsTotal, setPaymentsTotal] = useState(0);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [target, setTarget] = useState<PlanSummary | null>(null);
  const [paymentRef, setPaymentRef] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  const errorText = useCallback((code: string | null) => {
    const key = `errors.${code ?? ''}`;
    const text = translate(key);
    return text === key ? translate('error') : text;
  }, [translate]);

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    setLoading(true);
    setError(null);
    void Promise.all([
      getQuota(client, ownerId),
      listPlans(client, ownerId, plansPage, PAGE_SIZE),
      listPayments(client, ownerId, paymentsPage, PAGE_SIZE),
    ]).then(([quotaResult, plansResult, paymentsResult]) => {
      if (!active) return;
      setLoading(false);
      if (quotaResult.error || plansResult.error || paymentsResult.error) {
        setError(errorText(quotaResult.error ?? plansResult.error ?? paymentsResult.error));
        return;
      }
      setQuota(quotaResult.data);
      setPlans(plansResult.data?.items ?? []);
      setPlansTotal(plansResult.data?.total ?? 0);
      setPayments(paymentsResult.data?.items ?? []);
      setPaymentsTotal(paymentsResult.data?.total ?? 0);
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, plansPage, paymentsPage, reload, errorText]);

  const openRequest = (plan: PlanSummary) => {
    setTarget(plan);
    setPaymentRef('');
    setNote('');
    setFormError(null);
  };

  const closeRequest = () => setTarget(null);

  const submitRequest = async () => {
    if (!target) return;
    setBusy(true);
    setFormError(null);
    const result = await requestPayment(client, ownerId, { planId: target.id, paymentRef, note: note.trim() || null });
    setBusy(false);
    if (result.error) {
      setFormError(errorText(result.error));
      return;
    }
    setTarget(null);
    setNotice(translate('submitted'));
    setPaymentsPage(1);
    setReload((value) => value + 1);
  };

  const cancelPending = async () => {
    const pending = quota?.pendingPayment;
    if (!pending) return;
    setBusy(true);
    const result = await cancelPayment(client, ownerId, pending.id, pending.version);
    setBusy(false);
    if (result.error) {
      setError(errorText(result.error));
      return;
    }
    setNotice(translate('cancelled'));
    setReload((value) => value + 1);
  };

  const money = (value: number) => formatCdf(value, i18n.language, 0);
  const planName = (plan: { nameEn: string; nameFr: string }) => (i18n.language === 'fr' ? plan.nameFr : plan.nameEn);
  const paymentPlanName = (payment: PlanPayment) => (i18n.language === 'fr' ? payment.planNameFr : payment.planNameEn);
  const statusLabel = (status: string) => {
    const key = `statuses.${status}`;
    const text = translate(key);
    return text === key ? status : text;
  };
  const reasonLabel = (code?: string | null) => {
    if (!code) return '';
    const key = `reasons.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };

  const planColumns: TableColumn<PlanSummary>[] = [
    {
      key: 'name',
      header: translate('planName'),
      cell: (row) => (
        <div className="min-w-0">
          <p className={cn(textTones.identity, 'font-medium')}>{planName(row)}</p>
          <p className="text-label text-muted-foreground sm:hidden"><Num value={row.activeOfferLimit} /> {translate('postLimit').toLowerCase()}</p>
        </div>
      ),
    },
    { key: 'limit', header: translate('postLimit'), hideBelow: 'sm', align: 'right', cell: (row) => <span className="tabular-nums"><Num value={row.activeOfferLimit} /></span> },
    { key: 'period', header: translate('period'), hideBelow: 'md', align: 'right', cell: (row) => <span className="tabular-nums">{row.periodDays ? `${formatNumber(row.periodDays, i18n.language)} ${translate('days')}` : '-'}</span> },
    { key: 'price', header: translate('price'), align: 'right', cell: (row) => <span className="tabular-nums">{row.isFree ? translate('free') : money(row.priceCdf)}</span> },
    {
      key: 'action',
      header: '',
      headerHidden: true,
      align: 'right',
      cell: (row) => {
        const isCurrent = quota?.plan.id === row.id;
        return row.isFree || isCurrent ? (
          <span className="text-label text-muted-foreground">{isCurrent ? translate('current') : ''}</span>
        ) : (
          <Button size="sm" variant="outline" disabled={Boolean(quota?.pendingPayment)} onClick={() => openRequest(row)}>{translate('choose')}</Button>
        );
      },
    },
  ];

  const paymentColumns: TableColumn<PlanPayment>[] = [
    {
      key: 'date',
      header: translate('date'),
      hideBelow: 'sm',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.createdAt, timezone)}</span>,
    },
    {
      key: 'plan',
      header: translate('planName'),
      cell: (row) => (
        <div className="min-w-0">
          <p className={cn(textTones.identity, 'font-medium')}>{paymentPlanName(row)}</p>
          <p className="truncate text-label text-muted-foreground">{row.reasonCode ? reasonLabel(row.reasonCode) : row.paymentRef ?? ''}</p>
          <p className="text-label tabular-nums text-muted-foreground sm:hidden">{formatDateTime(row.createdAt, timezone)}</p>
        </div>
      ),
    },
    { key: 'amount', header: translate('amount'), align: 'right', cell: (row) => <span className="tabular-nums">{money(row.amountCdf)}</span> },
    { key: 'status', header: translate('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={TONES[row.status as keyof typeof TONES] ?? 'muted'} label={statusLabel(row.status)} /> },
  ];

  const pending = quota?.pendingPayment ?? null;
  const pendingPlan = pending ? paymentPlanName(pending) : '';
  return {
    owners,
    hasOwner: owners.length > 0,
    ownerId,
    setOwnerId,
    quota,
    loading,
    error,
    notice,
    dismissNotice: () => setNotice(null),
    busy,
    plans,
    plansTotal,
    plansPage,
    setPlansPage,
    payments,
    paymentsTotal,
    paymentsPage,
    setPaymentsPage,
    pageSize: PAGE_SIZE,
    planColumns,
    paymentColumns,
    statusTone: (status: string) => TONES[status as keyof typeof TONES] ?? 'muted',
    statusLabel,
    target,
    targetName: target ? planName(target) : '',
    targetAmount: target ? money(target.priceCdf) : '',
    closeRequest,
    paymentRef,
    setPaymentRef,
    note,
    setNote,
    formError,
    requestReady: paymentRef.trim().length > 0,
    submitRequest,
    cancelPending,
    pending,
    pendingPlan,
    currentName: quota ? planName(quota.plan) : '',
    usage: quota ? `${formatNumber(quota.used, i18n.language)} ${translate('of')} ${formatNumber(quota.limit, i18n.language)}` : '',
    remaining: quota ? formatNumber(quota.remaining, i18n.language) : '',
    endsOn: quota?.subscriptionEndsAt ? formatDay(quota.subscriptionEndsAt, timezone) : translate('noEnd'),
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      currentPlan: translate('currentPlan'),
      postsUsed: translate('postsUsed'),
      postsRemaining: translate('postsRemaining'),
      endsOn: translate('endsOn'),
      pendingTitle: translate('pendingTitle'),
      pendingBody: translate('pendingBody'),
      cancelRequest: translate('cancelRequest'),
      availablePlans: translate('availablePlans'),
      history: translate('history'),
      empty: translate('empty'),
      emptyPlans: translate('emptyPlans'),
      loading: translate('loading'),
      noOwner: translateOwner('noOwner'),
      noOwnerAction: translateOwner('noOwnerAction'),
      requestTitle: translate('requestTitle'),
      requestHelp: translate('requestHelp'),
      requestAmount: translate('requestAmount'),
      paymentRef: translate('paymentRef'),
      note: translate('note'),
      submit: translate('submit'),
      close: translate('close'),
    },
  };
};
