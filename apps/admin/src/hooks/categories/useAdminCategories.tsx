import { useState } from 'react';
import { ArrowDown, ArrowUp, ListChecks, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import type { ActionItem } from '@mungini/ui-web';
import { categoryColumns } from './categoryColumns';
import { useCategoryActions } from './useCategoryActions';
import { useCategoryCities } from './useCategoryCities';
import { useCategoryEditor } from './useCategoryEditor';
import { useCategoryList } from './useCategoryList';
import { useCategoryTree } from './useCategoryTree';
import { CATEGORY_STATUSES, type AdminCategory } from '@/types/categories/categories';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminCategories = () => {
  const { t, i18n } = useTranslation('adminCategories');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const locale = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [refreshToken, setRefreshToken] = useState(0);
  const navigate = useNavigate();
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useCategoryList(locale, refreshToken);
  const tree = useCategoryTree(list.rows, locale, refreshToken, !list.flat);
  const editor = useCategoryEditor({ parentId: '', locale, onSaved: refresh });
  const cities = useCategoryCities(refresh);
  const actions = useCategoryActions({ locale, onChanged: refresh });

  const openRow = (row: AdminCategory) => editor.openEdit(row);

  const rowActions = (row: AdminCategory): ActionItem[] => {
    const retired = row.status === 'RETIRED';
    return [
      { key: 'add', label: translate('actions.addChild'), icon: <Plus />, onSelect: () => editor.openCreate(row.id), disabled: retired },
      { key: 'edit', label: translate('actions.edit'), icon: <Pencil />, onSelect: () => editor.openEdit(row), disabled: retired },
      { key: 'rules', label: translate('actions.rules'), icon: <ListChecks />, onSelect: () => navigate(`/categories/${row.id}`) },
      { key: 'cities', label: translate('actions.cities'), icon: <MapPin />, onSelect: () => cities.open(row), disabled: retired },
      { key: 'up', label: translate('actions.moveUp'), icon: <ArrowUp />, onSelect: () => void actions.moveUp(row), disabled: retired, separatorBefore: true },
      { key: 'down', label: translate('actions.moveDown'), icon: <ArrowDown />, onSelect: () => void actions.moveDown(row), disabled: retired },
      { key: 'retire', label: translate('actions.retire'), icon: <Trash2 />, onSelect: () => actions.askRetire(row), disabled: retired, destructive: true, separatorBefore: true },
    ];
  };

  const forbidden = isFailureCode(list.error);

  return {
    ...list,
    rows: tree.rows,
    forbidden,
    error: forbidden || !list.error ? null : translate('errors.generic'),
    editor,
    cities,
    actions,
    openRow,
    rowActions,
    columns: categoryColumns({ translate, tree, treeMode: !list.flat }),
    statusOptions: [
      { value: 'all', label: translate('allStates') },
      ...CATEGORY_STATUSES.map((value) => ({ value, label: translate(`states.${value}`) })),
    ],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      status: translate('status'),
      newItem: translate('newCategory'),
      table: translate('table'),
      empty: translate(list.search ? 'emptySearch' : 'empty'),
      emptyHint: translate(list.search ? 'emptySearchHint' : 'emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      rootHint: translate('rootHint'),
      retireTitle: translate('retireTitle'),
      retireBody: translate('retireBody', { name: actions.retiring?.name ?? '' }),
      retireConfirm: translate('actions.retire'),
    },
  };
};

export type AdminCategoriesView = ReturnType<typeof useAdminCategories>;
