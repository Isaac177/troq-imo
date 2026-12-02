import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { listLanguagesPublic } from '@/services/attributes/languages.api';
import { createOption, updateOption } from '@/services/options/options.api';
import { codeOf, createOptionBody, newOption, optionFromRow, updateOptionBody, validateOption } from '@/utils/options/optionDraft';
import { NO_PARENT, OPTION_ERROR_CODES, type OptionDraft, type OptionItem } from '@/types/options/options';

type Options = { setKey: string; onSaved: () => void };

const BASE = 'en';

export const useOptionEditor = ({ setKey, onSaved }: Options) => {
  const { t } = useTranslation('adminOptions');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [locales, setLocales] = useState<string[]>([BASE]);
  const [draft, setDraft] = useState<OptionDraft>(() => newOption([BASE]));
  const [activeLocale, setActiveLocale] = useState(BASE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void listLanguagesPublic(client).then((codes) => {
      if (active && codes.length > 0) setLocales([BASE, ...codes.filter((code) => code !== BASE)]);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client]);

  const message = (code: string | null) => (code && (OPTION_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));

  const openCreate = () => {
    setError(null);
    setActiveLocale(BASE);
    setDraft(newOption(locales));
    setOpen(true);
  };

  const openEdit = (row: OptionItem) => {
    setError(null);
    setActiveLocale(BASE);
    setDraft(optionFromRow(row, locales, setKey));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSaving(false);
    setError(null);
  };

  const patch = (changes: Partial<OptionDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const changeLabel = (code: string, label: string) => setDraft((current) => {
    const next = { ...current, labels: { ...current.labels, [code]: label } };
    if (code === BASE && !current.id && !current.codeTouched) next.code = codeOf(label);
    return next;
  });

  const changeCode = (value: string) => patch({ code: value.toUpperCase().replace(/[^A-Z0-9_.:-]/g, ''), codeTouched: true });

  const changeParentSet = (value: string) => patch({ parentSet: value, parentCode: '' });

  const save = async () => {
    const problem = validateOption(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await (draft.id ? updateOption(client, draft.id, updateOptionBody(draft, setKey)) : createOption(client, setKey, createOptionBody(draft, setKey))).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      setError(message(result?.error ?? null));
      return;
    }
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return { open, isEdit: draft.id !== null, hasParent: draft.parentSet !== NO_PARENT, draft, locales, activeLocale, setActiveLocale, saving, error, openCreate, openEdit, close, patch, changeLabel, changeCode, changeParentSet, save };
};

export type OptionEditor = ReturnType<typeof useOptionEditor>;
