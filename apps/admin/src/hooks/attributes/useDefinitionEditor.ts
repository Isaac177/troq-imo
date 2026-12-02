import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { listLanguagesPublic } from '@/services/attributes/languages.api';
import { createDefinition, getDefinition, updateDefinition } from '@/services/attributes/definitions.api';
import { createDefinitionBody, definitionFromDetail, filterModesFor, newDefinition, slugKey, updateDefinitionBody, validateDefinition } from '@/utils/attributes/definitionDraft';
import { DEFINITION_ERROR_CODES, type AttributeDefinition, type DefinitionDraft, type LabelDraft } from '@/types/attributes/definitions';

type Options = { locale: string; onSaved: () => void };

const BASE = 'en';

export const useDefinitionEditor = ({ locale, onSaved }: Options) => {
  const { t } = useTranslation('adminAttributes');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [locales, setLocales] = useState<string[]>([BASE]);
  const [draft, setDraft] = useState<DefinitionDraft>(() => newDefinition([BASE]));
  const [activeLocale, setActiveLocale] = useState(BASE);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const token = useRef(0);

  useEffect(() => {
    let active = true;
    void listLanguagesPublic(client).then((codes) => {
      if (active && codes.length > 0) setLocales([BASE, ...codes.filter((code) => code !== BASE)]);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client]);

  const message = (code: string | null) => (code && (DEFINITION_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));

  const openCreate = () => {
    token.current += 1;
    setError(null);
    setLoading(false);
    setActiveLocale(BASE);
    setDraft(newDefinition(locales));
    setOpen(true);
  };

  const openEdit = (row: AttributeDefinition) => {
    const current = token.current + 1;
    token.current = current;
    setError(null);
    setLoading(true);
    setActiveLocale(BASE);
    setDraft({ ...newDefinition(locales), id: row.id, key: row.key, keyTouched: true, valueType: row.valueType, groupKey: row.groupKey, version: row.version });
    setOpen(true);
    void getDefinition(client, row.id, locale).then((result) => {
      if (token.current !== current) return;
      setLoading(false);
      if (!result.data) {
        setError(message(result.error));
        return;
      }
      setDraft(definitionFromDetail(result.data, locales));
    }).catch(() => {
      if (token.current !== current) return;
      setLoading(false);
      setError(translate('errors.generic'));
    });
  };

  const close = () => {
    token.current += 1;
    setOpen(false);
    setSaving(false);
    setLoading(false);
    setError(null);
  };

  const patch = (changes: Partial<DefinitionDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const changeType = (valueType: string) => setDraft((current) => ({
    ...current,
    valueType,
    unit: '',
    optionSetKey: '',
    dependsOnKey: '',
    min: '',
    max: '',
    step: '',
    maxLength: '',
    pattern: '',
    filterable: filterModesFor(valueType).includes(current.filterable) ? current.filterable : 'NONE',
  }));

  const patchLabel = (code: string, changes: Partial<LabelDraft>) => setDraft((current) => {
    const next = { ...current, translations: { ...current.translations, [code]: { label: '', help: '', ...current.translations[code], ...changes } } };
    if (code === BASE && 'label' in changes && !current.id && !current.keyTouched) next.key = slugKey(changes.label ?? '');
    return next;
  });

  const changeKey = (value: string) => patch({ key: slugKey(value), keyTouched: true });

  const save = async () => {
    const problem = validateDefinition(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await (draft.id ? updateDefinition(client, draft.id, updateDefinitionBody(draft)) : createDefinition(client, createDefinitionBody(draft))).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      setError(message(result?.error ?? null));
      return;
    }
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return { open, isEdit: draft.id !== null, draft, locales, activeLocale, setActiveLocale, saving, loading, error, openCreate, openEdit, close, patch, changeType, patchLabel, changeKey, save };
};

export type DefinitionEditor = ReturnType<typeof useDefinitionEditor>;
