import { useState } from 'react';
import { Pencil, Power, PowerOff } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { updateCity } from '@/services/cities/cities.api';
import { cityColumns } from './cityColumns';
import { useCityEditor } from './useCityEditor';
import { useCityList } from './useCityList';
import { CITY_ERROR_CODES, type City } from '@/types/cities/cities';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminCities = () => {
  const { t, i18n } = useTranslation('adminCities');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const french = i18n.language.startsWith('fr');
  const nameOf = (row: City) => (french ? row.nameFr : row.nameEn);
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useCityList(refreshToken);
  const editor = useCityEditor({ onSaved: refresh });
  const [deactivating, setDeactivating] = useState<City | null>(null);
  const [busy, setBusy] = useState(false);

  const setActive = async (row: City, active: boolean) => {
    const result = await updateCity(client, row.code, { active }).catch(() => null);
    if (!result?.data) {
      const code = result?.error ?? null;
      toast({ title: translate(code && (CITY_ERROR_CODES as readonly string[]).includes(code) ? `errors.${code}` : 'errors.generic'), tone: 'danger' });
      return;
    }
    toast({ title: translate(active ? 'activated' : 'deactivated'), tone: 'success' });
    refresh();
  };

  const confirmDeactivate = async () => {
    if (!deactivating) return;
    setBusy(true);
    await setActive(deactivating, false);
    setBusy(false);
    setDeactivating(null);
  };

  const rowActions = (row: City): ActionItem[] => [
    { key: 'edit', label: translate('actions.edit'), icon: <Pencil />, onSelect: () => editor.openEdit(row) },
    row.active
      ? { key: 'deactivate', label: translate('actions.deactivate'), icon: <PowerOff />, onSelect: () => setDeactivating(row), destructive: true, separatorBefore: true }
      : { key: 'activate', label: translate('actions.activate'), icon: <Power />, onSelect: () => void setActive(row, true), separatorBefore: true },
  ];

  const forbidden = isFailureCode(list.error);

  return {
    ...list,
    forbidden,
    error: forbidden || !list.error ? null : translate('errors.generic'),
    editor,
    rowActions,
    deactivating,
    busy,
    cancelDeactivate: () => setDeactivating(null),
    confirmDeactivate,
    columns: cityColumns(translate, nameOf),
    stateOptions: [
      { value: 'all', label: translate('allStates') },
      { value: 'true', label: translate('states.active') },
      { value: 'false', label: translate('states.inactive') },
    ],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      status: translate('status'),
      newItem: translate('newCity'),
      table: translate('table'),
      empty: translate(list.search ? 'emptySearch' : 'empty'),
      emptyHint: translate(list.search ? 'emptySearchHint' : 'emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      deactivateTitle: translate('deactivateTitle'),
      deactivateBody: translate('deactivateBody', { name: deactivating ? nameOf(deactivating) : '' }),
      deactivateConfirm: translate('actions.deactivate'),
    },
  };
};

export type AdminCitiesView = ReturnType<typeof useAdminCities>;
