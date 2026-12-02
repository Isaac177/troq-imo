import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { listCategoryCities, setCategoryCities } from '@/services/categories/categories.api';
import { CATEGORY_ERROR_CODES, type AdminCategory, type CategoryCity } from '@/types/categories/categories';

export const useCategoryCities = (onSaved: () => void) => {
  const { t } = useTranslation('adminCategories');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [target, setTarget] = useState<AdminCategory | null>(null);
  const [cities, setCities] = useState<CategoryCity[]>([]);
  const [enabled, setEnabled] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void listCategoryCities(client).then(({ data }) => {
      if (active && data) setCities(data.data);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client]);

  const open = (row: AdminCategory) => {
    setError(null);
    setEnabled(row.cities);
    setTarget(row);
  };

  const close = () => {
    setTarget(null);
    setSaving(false);
  };

  const toggle = (code: string, value: boolean) => setEnabled((current) => (value ? [...current, code] : current.filter((item) => item !== code)));

  const save = async () => {
    if (!target) return;
    if (enabled.length === 0) {
      setError(translate('errors.cityRequired'));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await setCategoryCities(client, target.id, cities.map((city) => ({ cityCode: city.code, enabled: enabled.includes(city.code) }))).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      const code = result?.error ?? null;
      setError(code && (CATEGORY_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
      return;
    }
    toast({ title: translate('citiesSaved'), tone: 'success' });
    close();
    onSaved();
  };

  return {
    target,
    cities: cities.map((city) => ({ code: city.code, name: city.name, enabled: enabled.includes(city.code) })),
    saving,
    error,
    open,
    close,
    toggle,
    save,
  };
};

export type CategoryCitiesEditor = ReturnType<typeof useCategoryCities>;
