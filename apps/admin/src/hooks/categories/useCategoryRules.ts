import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { updateCategory } from '@/services/categories/categories.api';
import { draftFromDetail, isDirty, isRoot, rulesBody, validateRules } from '@/utils/categories/ruleDraft';
import { CATEGORY_ERROR_CODES, type AdminCategoryDetail } from '@/types/categories/categories';
import { RULE_FIELD_NAMES, type RuleDraft, type RuleFieldName, type RuleValues } from '@/types/categories/rules';

type Options = { detail: AdminCategoryDetail; onSaved: () => Promise<void> };

export const useCategoryRules = ({ detail, onSaved }: Options) => {
  const { t } = useTranslation('adminCategoryRules');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [base, setBase] = useState<RuleDraft>(() => draftFromDetail(detail));
  const [draft, setDraft] = useState<RuleDraft>(base);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const root = isRoot(detail);

  useEffect(() => {
    const next = draftFromDetail(detail);
    setBase(next);
    setDraft(next);
  }, [detail]);

  const setInherited = (name: RuleFieldName, inherited: boolean) => setDraft((current) => ({
    values: inherited ? { ...current.values, [name]: base.values[name] } : current.values,
    inherited: { ...current.inherited, [name]: inherited },
  }));

  const setValue = <Name extends keyof RuleValues>(name: Name, value: RuleValues[Name]) => setDraft((current) => ({ ...current, values: { ...current.values, [name]: value } }));

  const toggleOption = (name: 'listingTypes' | 'priceModels' | 'pricePeriods' | 'sellerTypes' | 'verticalModules', option: string, checked: boolean) => {
    const current = draft.values[name];
    setValue(name, checked ? [...current, option] : current.filter((item) => item !== option));
  };

  const reset = () => {
    setDraft(base);
    setError(null);
  };

  const save = async () => {
    const problem = validateRules(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await updateCategory(client, detail.id, rulesBody(draft, detail.version, root)).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      const code = result?.error ?? null;
      setError(code && (CATEGORY_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
      return;
    }
    toast({ title: translate('rules.saved'), tone: 'success' });
    await onSaved();
  };

  return {
    draft,
    root,
    saving,
    error,
    dirty: isDirty(draft, base),
    fieldNames: RULE_FIELD_NAMES,
    setInherited,
    setValue,
    toggleOption,
    reset,
    save,
    translate,
  };
};

export type CategoryRulesEditor = ReturnType<typeof useCategoryRules>;
