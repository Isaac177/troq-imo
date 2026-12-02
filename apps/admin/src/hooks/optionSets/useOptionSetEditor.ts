import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { createOptionSet } from '@/services/optionSets/optionSets.api';
import { slugKey } from '@/utils/attributes/definitionDraft';
import { OPTION_SET_ERROR_CODES } from '@/types/optionSets/optionSets';

const KEY_PATTERN = /^[a-z][a-z0-9_]{1,63}$/;

type Options = { onSaved: () => void };

export const useOptionSetEditor = ({ onSaved }: Options) => {
  const { t } = useTranslation('adminOptionSets');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setKey('');
    setError(null);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSaving(false);
    setError(null);
  };

  const save = async () => {
    if (!KEY_PATTERN.test(key)) {
      setError(translate('errors.keyInvalid'));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await createOptionSet(client, key).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      const code = result?.error ?? null;
      setError(code && (OPTION_SET_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
      return;
    }
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return { open, keyValue: key, changeKey: (value: string) => setKey(slugKey(value).slice(0, 64)), saving, error, openCreate, close, save };
};

export type OptionSetEditor = ReturnType<typeof useOptionSetEditor>;
