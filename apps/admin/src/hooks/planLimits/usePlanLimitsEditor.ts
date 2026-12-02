import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { listAllPlanLimits, replacePlanLimits } from '@/services/planLimits/planLimits.api';
import { newRow, rowFromLimit, rowsBody, sortRows, validateRows } from '@/utils/planLimits/limitDraft';
import { PLAN_LIMIT_ERROR_CODES, type LimitRowDraft } from '@/types/planLimits/planLimits';
import type { Plan } from '@/types/plans/plans';

type Options = { plan: Plan | null; onSaved: () => void };

export const usePlanLimitsEditor = ({ plan, onSaved }: Options) => {
  const { t, i18n } = useTranslation('adminPlanLimits');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [rows, setRows] = useState<LimitRowDraft[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const planId = plan?.id ?? null;

  const describe = (code: string | null) => translate(code && (PLAN_LIMIT_ERROR_CODES as readonly string[]).includes(code) ? `errors.${code}` : 'errors.generic');

  useEffect(() => {
    if (!planId) return undefined;
    let alive = true;
    setLoading(true);
    setError(null);
    setDirty(false);
    setRows([]);
    void listAllPlanLimits(client, planId).then((result) => {
      if (!alive) return;
      setLoading(false);
      if (!result.data) {
        setError(describe(result.error));
        return;
      }
      setRows(sortRows(result.data.map(rowFromLimit)));
    }).catch(() => {
      if (!alive) return;
      setLoading(false);
      setError(translate('errors.generic'));
    });
    return () => {
      alive = false;
    };
  }, [client, planId]);

  const patch = (categoryId: string, changes: Partial<LimitRowDraft>) => {
    setDirty(true);
    setRows((current) => current.map((row) => (row.categoryId === categoryId ? { ...row, ...changes } : row)));
  };

  const remove = (categoryId: string) => {
    setDirty(true);
    setRows((current) => current.filter((row) => row.categoryId !== categoryId));
  };

  const add = (categoryId: string, path: string, name: string) => {
    if (rows.some((row) => row.categoryId === categoryId)) {
      setError(translate('errors.duplicate'));
      return;
    }
    setError(null);
    setDirty(true);
    setRows((current) => sortRows([...current, newRow(categoryId, path, name)]));
  };

  const save = async () => {
    if (!plan) return;
    const problem = validateRows(rows);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await replacePlanLimits(client, plan.id, rowsBody(rows, plan.version)).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      setError(describe(result?.error ?? null));
      return;
    }
    toast({ title: translate('saved'), tone: 'success' });
    onSaved();
  };

  const nameOf = (row: LimitRowDraft) => (i18n.language.startsWith('fr') ? row.nameFr : row.nameEn) || row.path;

  return { rows, loading, saving, error, dirty, patch, remove, add, save, nameOf, translate, french: i18n.language.startsWith('fr') };
};

export type PlanLimitsEditor = ReturnType<typeof usePlanLimitsEditor>;
