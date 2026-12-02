import { useState } from 'react';
import { Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { updateOption } from '@/services/options/options.api';
import { optionColumns } from './optionColumns';
import { useOptionEditor } from './useOptionEditor';
import { useOptionList } from './useOptionList';
import { useParentOptions } from './useParentOptions';
import { OPTION_ERROR_CODES, OPTION_STATUSES, type OptionItem, type OptionStatus } from '@/types/options/options';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminOptions = () => {
  const { t, i18n } = useTranslation('adminOptions');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const setKey = useParams().setKey ?? '';
  const locale = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useOptionList(setKey, locale, refreshToken);
  const editor = useOptionEditor({ setKey, onSaved: refresh });
  const parents = useParentOptions(locale, editor.draft.parentSet, editor.open);
  const [retiring, setRetiring] = useState<OptionItem | null>(null);
  const [busy, setBusy] = useState(false);

  const failure = (code: string | null) => translate(code && (OPTION_ERROR_CODES as readonly string[]).includes(code) ? `errors.${code}` : 'errors.generic');

  const changeStatus = async (row: OptionItem, status: OptionStatus) => {
    const result = await updateOption(client, row.id, { status }).catch(() => null);
    if (!result?.data) {
      toast({ title: failure(result?.error ?? null), tone: 'danger' });
      return false;
    }
    toast({ title: translate(status === 'RETIRED' ? 'retired' : 'reactivated'), tone: 'success' });
    refresh();
    return true;
  };

  const confirmRetire = async () => {
    if (!retiring) return;
    setBusy(true);
    await changeStatus(retiring, 'RETIRED');
    setBusy(false);
    setRetiring(null);
  };

  const rowActions = (row: OptionItem): ActionItem[] => [
    { key: 'edit', label: translate('actions.edit'), icon: <Pencil />, onSelect: () => editor.openEdit(row) },
    row.status === 'RETIRED'
      ? { key: 'reactivate', label: translate('actions.reactivate'), icon: <RotateCcw />, onSelect: () => void changeStatus(row, 'ACTIVE'), separatorBefore: true }
      : { key: 'retire', label: translate('actions.retire'), icon: <Trash2 />, onSelect: () => setRetiring(row), destructive: true, separatorBefore: true },
  ];

  const forbidden = isFailureCode(list.error);
  const missing = list.error === 'OPTION_SET_NOT_FOUND';

  return {
    ...list,
    setKey,
    forbidden,
    missing,
    error: forbidden || missing || !list.error ? null : translate('errors.generic'),
    editor,
    parents,
    rowActions,
    retiring,
    busy,
    cancelRetire: () => setRetiring(null),
    confirmRetire,
    columns: optionColumns(translate),
    statusOptions: [{ value: 'all', label: translate('allStates') }, ...OPTION_STATUSES.map((value) => ({ value, label: translate(`states.${value}`) }))],
    labels: {
      back: translate('back'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      status: translate('status'),
      newItem: translate('newOption'),
      table: translate('table'),
      empty: translate(list.search ? 'emptySearch' : 'empty'),
      emptyHint: translate(list.search ? 'emptySearchHint' : 'emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      missing: translate('missing'),
      missingHint: translate('missingHint'),
      retireTitle: translate('retireTitle'),
      retireBody: translate('retireBody', { name: retiring?.label || retiring?.code || '' }),
      retireConfirm: translate('actions.retire'),
    },
  };
};

export type AdminOptionsView = ReturnType<typeof useAdminOptions>;
