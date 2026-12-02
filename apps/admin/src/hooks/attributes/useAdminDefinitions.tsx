import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { retireDefinition } from '@/services/attributes/definitions.api';
import { definitionColumns } from './definitionColumns';
import { useDefinitionEditor } from './useDefinitionEditor';
import { useDefinitionList } from './useDefinitionList';
import { useDefinitionOptions } from './useDefinitionOptions';
import { DEFINITION_STATUSES, VALUE_TYPES, type AttributeDefinition } from '@/types/attributes/definitions';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminDefinitions = () => {
  const { t, i18n } = useTranslation('adminAttributes');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const locale = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useDefinitionList(locale, refreshToken);
  const editor = useDefinitionEditor({ locale, onSaved: refresh });
  const choice = editor.draft.valueType === 'CHOICE' || editor.draft.valueType === 'MULTI_CHOICE';
  const options = useDefinitionOptions(locale, editor.open && choice);
  const [retiring, setRetiring] = useState<AttributeDefinition | null>(null);
  const [busy, setBusy] = useState(false);

  const groupName = (key: string) => options.groups.find((item) => item.value === key)?.label ?? key;

  const confirmRetire = async () => {
    if (!retiring) return;
    setBusy(true);
    const result = await retireDefinition(client, retiring.id).catch(() => null);
    setBusy(false);
    setRetiring(null);
    if (!result?.data) {
      toast({ title: translate('errors.generic'), tone: 'danger' });
      return;
    }
    toast({ title: translate('retired'), tone: 'success' });
    refresh();
  };

  const rowActions = (row: AttributeDefinition): ActionItem[] => [
    { key: 'edit', label: translate('actions.edit'), icon: <Pencil />, onSelect: () => editor.openEdit(row) },
    { key: 'retire', label: translate('actions.retire'), icon: <Trash2 />, onSelect: () => setRetiring(row), disabled: row.status === 'RETIRED', destructive: true, separatorBefore: true },
  ];

  const forbidden = isFailureCode(list.error);

  return {
    ...list,
    forbidden,
    error: forbidden || !list.error ? null : translate('errors.generic'),
    editor,
    options,
    rowActions,
    retiring,
    busy,
    cancelRetire: () => setRetiring(null),
    confirmRetire,
    columns: definitionColumns(translate, groupName),
    statusOptions: [{ value: 'all', label: translate('allStates') }, ...DEFINITION_STATUSES.map((value) => ({ value, label: translate(`states.${value}`) }))],
    typeOptions: [{ value: 'all', label: translate('allTypes') }, ...VALUE_TYPES.map((value) => ({ value, label: translate(`types.${value}`) }))],
    groupOptions: [{ value: 'all', label: translate('allGroups') }, ...options.groups],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      status: translate('status'),
      type: translate('type'),
      group: translate('group'),
      newItem: translate('newAttribute'),
      table: translate('table'),
      empty: translate(list.search ? 'emptySearch' : 'empty'),
      emptyHint: translate(list.search ? 'emptySearchHint' : 'emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      retireTitle: translate('retireTitle'),
      retireBody: translate('retireBody', { name: retiring?.label || retiring?.key || '' }),
      retireConfirm: translate('actions.retire'),
    },
  };
};

export type AdminDefinitionsView = ReturnType<typeof useAdminDefinitions>;
