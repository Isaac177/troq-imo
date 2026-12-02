import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, useDebouncedValue, type SelectOption } from '@mungini/ui-web';
import { createMount, listAttributeGroups, searchAttributes, updateMount } from '@/services/categories/categoryAttributes.api';
import { createBody, emptyMount, mountToDraft, updateBody, validateMount } from '@/utils/categories/mountDraft';
import { MOUNT_ERROR_CODES, type CategoryMount, type MountDraft } from '@/types/categories/mounts';

type Options = { categoryId: string; locale: string; onSaved: () => void };

export const useMountEditor = ({ categoryId, locale, onSaved }: Options) => {
  const { t } = useTranslation('adminCategoryRules');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MountDraft>(emptyMount);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attributeSearch, setAttributeSearch] = useState('');
  const search = useDebouncedValue(attributeSearch, 250);
  const [attributeOptions, setAttributeOptions] = useState<SelectOption[]>([]);
  const [attributesLoading, setAttributesLoading] = useState(false);
  const [groupOptions, setGroupOptions] = useState<SelectOption[]>([]);
  const isEdit = draft.id !== null;

  useEffect(() => {
    if (!open || isEdit || draft.target !== 'attribute') return undefined;
    let active = true;
    setAttributesLoading(true);
    void searchAttributes(client, locale, search).then((result) => {
      if (!active) return;
      setAttributesLoading(false);
      setAttributeOptions((result.data?.items ?? []).map((item) => ({ value: item.key, label: item.label || item.key, detail: item.key })));
    }).catch(() => {
      if (active) setAttributesLoading(false);
    });
    return () => {
      active = false;
    };
  }, [client, locale, open, isEdit, draft.target, search]);

  useEffect(() => {
    if (!open || isEdit || draft.target !== 'group') return undefined;
    let active = true;
    void listAttributeGroups(client, locale).then((result) => {
      if (active) setGroupOptions((result.data?.items ?? []).map((item) => ({ value: item.key, label: item.label || item.key })));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, locale, open, isEdit, draft.target]);

  const message = (code: string | null) => (code && (MOUNT_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));

  const openCreate = () => {
    setDraft(emptyMount());
    setAttributeSearch('');
    setError(null);
    setOpen(true);
  };

  const openEdit = (row: CategoryMount) => {
    setDraft(mountToDraft(row));
    setError(null);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSaving(false);
    setError(null);
  };

  const patch = (changes: Partial<MountDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const save = async () => {
    const problem = validateMount(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await (draft.id ? updateMount(client, draft.id, updateBody(draft)) : createMount(client, categoryId, createBody(draft))).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      setError(message(result?.error ?? null));
      return;
    }
    toast({ title: translate('attributes.saved'), tone: 'success' });
    close();
    onSaved();
  };

  return {
    open,
    isEdit,
    draft,
    saving,
    error,
    attributeSearch,
    setAttributeSearch,
    attributeOptions,
    attributesLoading,
    groupOptions,
    openCreate,
    openEdit,
    close,
    patch,
    save,
  };
};

export type MountEditor = ReturnType<typeof useMountEditor>;
