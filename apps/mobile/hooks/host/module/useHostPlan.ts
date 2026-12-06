import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatCdf, formatCharge, formatDay, formatNumber } from '@mungini/utils';
import { hostTimeZone } from '@/utils/host/zone';
import { getQuota, listPayments, listPlans } from '@/services/host/plans.api';
import type { HostPayment, HostPlan, HostPlanCard, HostQuota } from '@/types/host/plans';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';

export const useHostPlan = (ownerId: string) => {
  const { client } = useSession();
  const { t, i18n } = useTranslation('mobileHost');
  const plansCopy = useNamespaceCopy('ownerPlans');
  const [quota, setQuota] = useState<HostQuota | null>(null);
  const [plans, setPlans] = useState<HostPlan[]>([]);
  const [payments, setPayments] = useState<HostPayment[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [key, setKey] = useState(0);
  const fr = i18n.language.startsWith('fr');

  useEffect(() => {
    let live = true;
    setState('loading');
    void Promise.all([getQuota(client, ownerId), listPlans(client, ownerId), listPayments(client, ownerId)]).then(([quotaResult, planResult, paymentResult]) => {
      if (!live) return;
      setQuota(quotaResult.data);
      setPlans(planResult.data ?? []);
      setPayments(paymentResult.data ?? []);
      setState(quotaResult.data ? 'ready' : 'error');
    });
    return () => {
      live = false;
    };
  }, [client, ownerId, key]);

  const name = useCallback((plan: { nameEn: string; nameFr: string }) => (fr ? plan.nameFr : plan.nameEn), [fr]);
  const price = useCallback((plan: HostPlan) => (plan.isFree ? t('module.free') : formatCdf(plan.priceCdf, i18n.language, 0)), [t, i18n.language]);

  return {
    state,
    reload: () => setKey((value) => value + 1),
    current: quota
      ? {
          name: name(quota.plan),
          used: formatNumber(quota.used, i18n.language),
          limit: formatNumber(quota.limit, i18n.language),
          remaining: formatNumber(quota.remaining, i18n.language),
          ratio: quota.limit > 0 ? Math.min(1, quota.used / quota.limit) : 0,
          ends: quota.subscriptionEndsAt ? formatDay(quota.subscriptionEndsAt, hostTimeZone) : null,
        }
      : null,
    plans: plans.map((plan): HostPlanCard => {
      const months = (plan.periodDays ?? 30) / 30;
      return {
        id: plan.id,
        code: plan.code,
        name: name(plan),
        price: price(plan),
        monthly: !plan.isFree && (plan.periodDays ?? 0) > 30 ? formatCdf(Math.round(plan.priceCdf / months), i18n.language, 0) : '',
        limit: `${formatNumber(plan.activeOfferLimit, i18n.language)} ${t('module.activePosts')}`,
        period: plan.periodDays ? `${formatNumber(plan.periodDays, i18n.language)} ${t('module.days')}` : '',
        current: quota?.plan.id === plan.id,
      };
    }),
    payments: payments.map((payment) => ({
      id: payment.id,
      plan: name({ nameEn: payment.planNameEn, nameFr: payment.planNameFr }),
      amount: formatCharge(payment.chargedAmount, payment.currency, i18n.language),
      date: formatDay(payment.createdAt, hostTimeZone),
      status: plansCopy(`statuses.${payment.status}`),
    })),
    labels: {
      title: t('module.planTitle'),
      back: t('module.back'),
      current: t('module.currentPlan'),
      used: t('module.used'),
      remaining: t('module.remaining'),
      endsOn: t('module.endsOn'),
      plans: t('module.plans'),
      history: t('module.history'),
      noPayments: t('module.noPayments'),
      error: t('module.loadError'),
      retry: t('module.retry'),
      currentBadge: plansCopy('current'),
      popular: plansCopy('popular'),
      perMonth: plansCopy('perMonth'),
    },
  };
};
