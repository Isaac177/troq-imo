import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { retireGroup } from '@/services/attributeGroups/groups.api';
import { groupColumns } from './groupColumns';
import { useGroupEditor } from './useGroupEditor';
import { useGroupList } from './useGroupList';
import type { AttributeGroup } from '@/types/attributeGroups/groups';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminGroups = () => {
  const { t, i18n } = useTranslation('adminAttributeGroups');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const locale = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useGroupList(locale, refreshToken);
  const editor = useGroupEditor({ onSaved: refresh });
  const [retiring, setRetiring] = useState<AttributeGroup | null>(null);
  const [busy, setBusy] = useState(false);

  const confirmRetire = async () => {
    if (!retiring) return;
    setBusy(true);
    const result = await retireGroup(client, retiring.id).catch(() => null);
    setBusy(false);
    setRetiring(null);
    if (!result?.data) {
      toast({ title: translate('errors.generic'), tone: 'danger' });
      return;
    }
    toast({ title: translate('retired'), tone: 'success' });
    refresh();
  };

  const rowActions = (row: AttributeGroup): ActionItem[] => [
    { key: 'edit', label: translate('actions.edit'), icon: <Pencil />, onSelect: () => editor.openEdit(row) },
    { key: 'retire', label: translate('actions.retire'), icon: <Trash2 />, onSelect: () => setRetiring(row), disabled: row.status === 'RETIRED', destructive: true, separatorBefore: true },
  ];

  const forbidden = isFailureCode(list.error);

  return {
    ...list,
    forbidden,
    error: forbidden || !list.error ? null : translate('errors.generic'),
    editor,
    rowActions,
    retiring,
    busy,
    cancelRetire: () => setRetiring(null),
    confirmRetire,
    columns: groupColumns(translate),
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      newItem: translate('newGroup'),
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

export type AdminGroupsView = ReturnType<typeof useAdminGroups>;
