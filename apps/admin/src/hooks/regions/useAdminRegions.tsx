import { useState } from 'react';
import { Pencil, Power, PowerOff } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { updateRegion } from '@/services/regions/regions.api';
import { regionColumns } from './regionColumns';
import { useRegionEditor } from './useRegionEditor';
import { useRegionList } from './useRegionList';
import { useRegionLookups } from './useRegionLookups';
import { useRegionParents } from './useRegionParents';
import { CREATABLE_LEVELS, REGION_ERROR_CODES, REGION_LEVELS, type Region } from '@/types/regions/regions';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminRegions = () => {
  const { t, i18n } = useTranslation('adminRegions');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const french = i18n.language.startsWith('fr');
  const pick = (nameEn: string, nameFr: string) => (french ? nameFr : nameEn);
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useRegionList(refreshToken);
  const lookups = useRegionLookups(refreshToken);
  const editor = useRegionEditor({ defaultCity: lookups.cities[0]?.code ?? '', onSaved: refresh });
  const parents = useRegionParents(editor.draft.cityCode, editor.draft.level, editor.open && !editor.isEdit, pick, (level) => translate(`levels.${level}`));
  const [deactivating, setDeactivating] = useState<Region | null>(null);
  const [busy, setBusy] = useState(false);

  const cityName = (code: string) => {
    const city = lookups.cities.find((item) => item.code === code);
    return city ? pick(city.nameEn, city.nameFr) : code;
  };
  const parentName = (row: Region) => {
    const parent = row.parentId ? lookups.parents.get(row.parentId) : undefined;
    return parent ? pick(parent.nameEn, parent.nameFr) : '';
  };

  const setActive = async (row: Region, active: boolean) => {
    const result = await updateRegion(client, row.id, { active }).catch(() => null);
    if (!result?.data) {
      const code = result?.error ?? null;
      toast({ title: translate(code && (REGION_ERROR_CODES as readonly string[]).includes(code) ? `errors.${code}` : 'errors.generic'), tone: 'danger' });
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

  const rowActions = (row: Region): ActionItem[] => [
    { key: 'edit', label: translate('actions.edit'), icon: <Pencil />, onSelect: () => editor.openEdit(row) },
    row.active
      ? { key: 'deactivate', label: translate('actions.deactivate'), icon: <PowerOff />, onSelect: () => setDeactivating(row), destructive: true, separatorBefore: true }
      : { key: 'activate', label: translate('actions.activate'), icon: <Power />, onSelect: () => void setActive(row, true), separatorBefore: true },
  ];

  const forbidden = isFailureCode(list.error);
  const regionName = (row: Region) => pick(row.nameEn, row.nameFr);

  return {
    ...list,
    forbidden,
    error: forbidden || !list.error ? null : translate('errors.generic'),
    editor,
    parents,
    cityOptions: lookups.cities.map((city) => ({ value: city.code, label: pick(city.nameEn, city.nameFr) })),
    levelOptions: [...CREATABLE_LEVELS].map((value) => ({ value, label: translate(`levels.${value}`) })),
    rowActions,
    deactivating,
    busy,
    cancelDeactivate: () => setDeactivating(null),
    confirmDeactivate,
    columns: regionColumns(translate, { region: regionName, parent: parentName, city: cityName }),
    filterCities: [{ value: 'all', label: translate('allCities') }, ...lookups.cities.map((city) => ({ value: city.code, label: pick(city.nameEn, city.nameFr) }))],
    filterLevels: [{ value: 'all', label: translate('allLevels') }, ...REGION_LEVELS.map((value) => ({ value, label: translate(`levels.${value}`) }))],
    filterStates: [
      { value: 'all', label: translate('allStates') },
      { value: 'true', label: translate('states.active') },
      { value: 'false', label: translate('states.inactive') },
    ],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      city: translate('city'),
      level: translate('level'),
      status: translate('status'),
      newItem: translate('newRegion'),
      table: translate('table'),
      empty: translate(list.search ? 'emptySearch' : 'empty'),
      emptyHint: translate(list.search ? 'emptySearchHint' : 'emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      deactivateTitle: translate('deactivateTitle'),
      deactivateBody: translate('deactivateBody', { name: deactivating ? regionName(deactivating) : '' }),
      deactivateConfirm: translate('actions.deactivate'),
    },
  };
};

export type AdminRegionsView = ReturnType<typeof useAdminRegions>;
