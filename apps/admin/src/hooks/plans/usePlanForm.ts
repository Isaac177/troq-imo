import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { createPlan, updatePlan } from '@/services/plans/plans.api';
import type { Plan } from '@/types/plans/plans';
import { usePlanLabels } from '@/hooks/plans/usePlanLabels';

type Props = { open: boolean; plan: Plan | null; onSaved: () => void };

const STATUSES = ['ACTIVE', 'ARCHIVED'];

export const usePlanForm = ({ open, plan, onSaved }: Props) => {
  const labels = usePlanLabels();
  const { client } = useSession();
  const [code, setCode] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [limit, setLimit] = useState('');
  const [price, setPrice] = useState('');
  const [period, setPeriod] = useState('');
  const [position, setPosition] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setCode(plan?.code ?? '');
    setNameEn(plan?.nameEn ?? '');
    setNameFr(plan?.nameFr ?? '');
    setLimit(plan ? String(plan.activeOfferLimit) : '');
    setPrice(plan ? String(plan.priceCdf) : '');
    setPeriod(plan?.periodDays ? String(plan.periodDays) : '30');
    setPosition(plan ? String(plan.position) : '100');
    setStatus(plan?.status ?? 'ACTIVE');
  }, [open, plan]);

  const locked = Boolean(plan?.isFree);
  const ready = Boolean(nameEn.trim() && nameFr.trim() && limit.trim() && (plan || (code.trim() && price.trim() && period.trim())));

  const submit = async () => {
    setBusy(true);
    setError(null);
    const result = plan
      ? await updatePlan(client, plan.id, {
          nameEn: nameEn.trim(),
          nameFr: nameFr.trim(),
          activeOfferLimit: Number(limit),
          position: Number(position),
          expectedVersion: plan.version,
          ...(locked ? {} : { priceCdf: Number(price), periodDays: Number(period), status }),
        })
      : await createPlan(client, {
          code: code.trim(),
          nameEn: nameEn.trim(),
          nameFr: nameFr.trim(),
          activeOfferLimit: Number(limit),
          priceCdf: Number(price),
          periodDays: Number(period),
          position: Number(position),
        });
    setBusy(false);
    if (result.error) {
      setError(labels.error(result.error));
      return;
    }
    onSaved();
  };

  return {
    labels,
    isEdit: Boolean(plan),
    locked,
    code, setCode,
    nameEn, setNameEn,
    nameFr, setNameFr,
    limit, setLimit,
    price, setPrice,
    period, setPeriod,
    position, setPosition,
    status, setStatus,
    statusOptions: STATUSES.map((value) => ({ value, label: labels.planStatus(value) })),
    busy,
    error,
    ready,
    submit,
  };
};

export type PlanFormView = ReturnType<typeof usePlanForm>;
