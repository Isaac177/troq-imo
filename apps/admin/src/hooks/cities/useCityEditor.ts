import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { listLanguagesPublic } from '@/services/attributes/languages.api';
import { createCity, updateCity } from '@/services/cities/cities.api';
import { cityFromRow, codeOf, createCityBody, newCity, updateCityBody, validateCity } from '@/utils/cities/cityDraft';
import { CITY_ERROR_CODES, FALLBACK_LANGUAGES, type City, type CityDraft } from '@/types/cities/cities';

type Options = { onSaved: () => void };

export const useCityEditor = ({ onSaved }: Options) => {
  const { t } = useTranslation('adminCities');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [languages, setLanguages] = useState<string[]>([...FALLBACK_LANGUAGES]);
  const [draft, setDraft] = useState<CityDraft>(newCity);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void listLanguagesPublic(client).then((codes) => {
      if (alive && codes.length > 0) setLanguages(codes);
    }).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [client]);

  const openCreate = () => {
    setError(null);
    setDraft(newCity());
    setOpen(true);
  };

  const openEdit = (row: City) => {
    setError(null);
    setDraft(cityFromRow(row));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSaving(false);
    setError(null);
  };

  const patch = (changes: Partial<CityDraft>) => setDraft((current) => ({ ...current, ...changes }));
  const changeNameEn = (value: string) => setDraft((current) => ({ ...current, nameEn: value, code: current.isEdit || current.codeTouched ? current.code : codeOf(value) }));
  const changeCode = (value: string) => patch({ code: codeOf(value), codeTouched: true });

  const save = async () => {
    const problem = validateCity(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await (draft.isEdit ? updateCity(client, draft.code, updateCityBody(draft)) : createCity(client, createCityBody(draft))).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      const code = result?.error ?? null;
      setError(code && (CITY_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
      return;
    }
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return { open, languages, draft, saving, error, openCreate, openEdit, close, patch, changeNameEn, changeCode, save };
};

export type CityEditor = ReturnType<typeof useCityEditor>;
