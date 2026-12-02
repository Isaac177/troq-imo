import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { listLanguagesPublic } from '@/services/attributes/languages.api';
import { createGroup, updateGroup } from '@/services/attributeGroups/groups.api';
import { createGroupBody, groupFromRow, newGroup, slugKey, updateGroupBody, validateGroup } from '@/utils/attributeGroups/groupDraft';
import { GROUP_ERROR_CODES, type AttributeGroup, type GroupDraft } from '@/types/attributeGroups/groups';

type Options = { onSaved: () => void };

const BASE = 'en';

export const useGroupEditor = ({ onSaved }: Options) => {
  const { t } = useTranslation('adminAttributeGroups');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [locales, setLocales] = useState<string[]>([BASE]);
  const [draft, setDraft] = useState<GroupDraft>(() => newGroup([BASE]));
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

  const message = (code: string | null) => (code && (GROUP_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));

  const openCreate = () => {
    setError(null);
    setActiveLocale(BASE);
    setDraft(newGroup(locales));
    setOpen(true);
  };

  const openEdit = (row: AttributeGroup) => {
    setError(null);
    setActiveLocale(BASE);
    setDraft(groupFromRow(row, locales));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSaving(false);
    setError(null);
  };

  const patch = (changes: Partial<GroupDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const changeLabel = (code: string, label: string) => setDraft((current) => {
    const next = { ...current, labels: { ...current.labels, [code]: label } };
    if (code === BASE && !current.id && !current.keyTouched) next.key = slugKey(label);
    return next;
  });

  const changeKey = (value: string) => patch({ key: slugKey(value), keyTouched: true });

  const save = async () => {
    const problem = validateGroup(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await (draft.id ? updateGroup(client, draft.id, updateGroupBody(draft)) : createGroup(client, createGroupBody(draft))).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      setError(message(result?.error ?? null));
      return;
    }
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return { open, isEdit: draft.id !== null, draft, locales, activeLocale, setActiveLocale, saving, error, openCreate, openEdit, close, patch, changeLabel, changeKey, save };
};

export type GroupEditor = ReturnType<typeof useGroupEditor>;
