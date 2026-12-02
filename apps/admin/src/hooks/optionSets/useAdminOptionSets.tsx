import { useState } from 'react';
import { List, RotateCcw, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { setOptionSetStatus } from '@/services/optionSets/optionSets.api';
import { optionSetColumns } from './optionSetColumns';
import { useOptionSetEditor } from './useOptionSetEditor';
import { useOptionSetList } from './useOptionSetList';
import { OPTION_SET_ERROR_CODES, OPTION_SET_STATUSES, type OptionSet } from '@/types/optionSets/optionSets';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminOptionSets = () => {
  const { t } = useTranslation('adminOptionSets');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const navigate = useNavigate();
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useOptionSetList(refreshToken);
  const editor = useOptionSetEditor({ onSaved: refresh });
  const [retiring, setRetiring] = useState<OptionSet | null>(null);
  const [busy, setBusy] = useState(false);

  const failure = (code: string | null) => translate(code && (OPTION_SET_ERROR_CODES as readonly string[]).includes(code) ? `errors.${code}` : 'errors.generic');

  const confirmRetire = async () => {
    if (!retiring) return;
    setBusy(true);
    const result = await setOptionSetStatus(client, retiring, 'RETIRED').catch(() => null);
    setBusy(false);
    setRetiring(null);
    if (!result?.data) {
      toast({ title: failure(result?.error ?? null), tone: 'danger' });
      return;
    }
    toast({ title: translate('retired'), tone: 'success' });
    refresh();
  };

  const reactivate = async (row: OptionSet) => {
    const result = await setOptionSetStatus(client, row, 'ACTIVE').catch(() => null);
    if (!result?.data) {
      toast({ title: failure(result?.error ?? null), tone: 'danger' });
      return;
    }
    toast({ title: translate('reactivated'), tone: 'success' });
    refresh();
  };

  const openOptions = (row: OptionSet) => navigate(`/option-sets/${row.key}`);

  const rowActions = (row: OptionSet): ActionItem[] => [
    { key: 'options', label: translate('actions.options'), icon: <List />, onSelect: () => openOptions(row) },
    row.status === 'RETIRED'
      ? { key: 'reactivate', label: translate('actions.reactivate'), icon: <RotateCcw />, onSelect: () => void reactivate(row), separatorBefore: true }
      : { key: 'retire', label: translate('actions.retire'), icon: <Trash2 />, onSelect: () => setRetiring(row), destructive: true, separatorBefore: true },
  ];

  const forbidden = isFailureCode(list.error);

  return {
    ...list,
    forbidden,
    error: forbidden || !list.error ? null : translate('errors.generic'),
    editor,
    rowActions,
    openOptions,
    retiring,
    busy,
    cancelRetire: () => setRetiring(null),
    confirmRetire,
    columns: optionSetColumns(translate),
    statusOptions: [{ value: 'all', label: translate('allStates') }, ...OPTION_SET_STATUSES.map((value) => ({ value, label: translate(`states.${value}`) }))],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      status: translate('status'),
      newItem: translate('newSet'),
      table: translate('table'),
      empty: translate(list.search ? 'emptySearch' : 'empty'),
      emptyHint: translate(list.search ? 'emptySearchHint' : 'emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      retireTitle: translate('retireTitle'),
      retireBody: translate('retireBody', { name: retiring?.key ?? '' }),
      retireConfirm: translate('actions.retire'),
      createTitle: translate('form.createTitle'),
      createDescription: translate('form.createDescription'),
      key: translate('form.key'),
      keyHelp: translate('form.keyHelp'),
      cancel: translate('form.cancel'),
      save: translate('form.save'),
    },
  };
};

export type AdminOptionSetsView = ReturnType<typeof useAdminOptionSets>;
