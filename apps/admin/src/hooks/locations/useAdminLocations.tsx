import { useState } from 'react';
import { Building2, MapPinned, Pencil, Power, PowerOff } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { updateCity } from '@/services/cities/cities.api';
import { updateRegion } from '@/services/regions/regions.api';
import { useCityEditor } from '@/hooks/cities/useCityEditor';
import { useCityList } from '@/hooks/cities/useCityList';
import { useRegionEditor } from '@/hooks/regions/useRegionEditor';
import { useRegionParents } from '@/hooks/regions/useRegionParents';
import { CREATABLE_LEVELS } from '@/types/regions/regions';
import { locationColumns } from './locationColumns';
import { useLocationBranches } from './useLocationBranches';
import { useLocationCityOptions } from './useLocationCityOptions';
import type { LocationRow } from '@/types/locations/locations';

type Translate = (key: string, options?: Record<string, unknown>) => string;

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminLocations = () => {
  const { t, i18n } = useTranslation('adminLocations');
  const translate = t as unknown as Translate;
  const cityText = useTranslation('adminCities').t as unknown as Translate;
  const regionText = useTranslation('adminRegions').t as unknown as Translate;
  const { client } = useSession();
  const french = i18n.language.startsWith('fr');
  const pick = (nameEn: string, nameFr: string) => (french ? nameFr : nameEn);
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useCityList(refreshToken);
  const branches = useLocationBranches(list.rows, refreshToken);
  const cityOptions = useLocationCityOptions(refreshToken, pick);
  const cityEditor = useCityEditor({ onSaved: refresh });
  const regionEditor = useRegionEditor({ defaultCity: cityOptions[0]?.value ?? '', onSaved: refresh });
  const parents = useRegionParents(regionEditor.draft.cityCode, regionEditor.draft.level, regionEditor.open && !regionEditor.isEdit, pick, (level) => regionText(`levels.${level}`));
  const [deactivating, setDeactivating] = useState<LocationRow | null>(null);
  const [busy, setBusy] = useState(false);

  const nameOf = (row: LocationRow) => (row.kind === 'city' ? pick(row.city.nameEn, row.city.nameFr) : pick(row.region.nameEn, row.region.nameFr));

  const setActive = async (row: LocationRow, active: boolean) => {
    const result = await (row.kind === 'city' ? updateCity(client, row.city.code, { active }) : updateRegion(client, row.region.id, { active })).catch(() => null);
    if (!result?.data) {
      const code = result?.error ?? null;
      const source = row.kind === 'city' ? cityText : regionText;
      toast({ title: code && code !== 'INTERNAL_ERROR' ? source(`errors.${code}`) : translate('errors.generic'), tone: 'danger' });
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

  const addChild = (row: LocationRow) => {
    if (row.kind === 'city') {
      regionEditor.openCreateIn(row.city.code, 'COMMUNE', branches.rootOf(row.city.code)?.id ?? '');
      return;
    }
    regionEditor.openCreateIn(row.region.cityCode, 'NEIGHBORHOOD', row.region.id);
    branches.expand(row.key);
  };

  const openRow = (row: LocationRow) => (row.kind === 'city' ? cityEditor.openEdit(row.city) : regionEditor.openEdit(row.region));

  const rowActions = (row: LocationRow): ActionItem[] => {
    const active = row.kind === 'city' ? row.city.active : row.region.active;
    const items: ActionItem[] = [{ key: 'edit', label: translate('actions.edit'), icon: <Pencil />, onSelect: () => openRow(row) }];
    if (row.kind === 'city') items.push({ key: 'add', label: translate('actions.addCommune'), icon: <Building2 />, onSelect: () => addChild(row) });
    if (row.kind === 'region' && row.region.level === 'COMMUNE') items.push({ key: 'add', label: translate('actions.addNeighborhood'), icon: <MapPinned />, onSelect: () => addChild(row) });
    items.push(active
      ? { key: 'deactivate', label: translate('actions.deactivate'), icon: <PowerOff />, onSelect: () => setDeactivating(row), destructive: true, separatorBefore: true }
      : { key: 'activate', label: translate('actions.activate'), icon: <Power />, onSelect: () => void setActive(row, true), separatorBefore: true });
    return items;
  };

  const forbidden = isFailureCode(list.error);
  const deactivatingCity = deactivating?.kind === 'city';

  return {
    ...list,
    rows: branches.rows,
    forbidden,
    error: forbidden || !list.error ? null : translate('errors.generic'),
    cityEditor,
    regionForm: {
      editor: regionEditor,
      parents,
      cityOptions,
      levelOptions: [...CREATABLE_LEVELS].map((value) => ({ value, label: regionText(`levels.${value}`) })),
    },
    openRow,
    rowActions,
    deactivating,
    busy,
    cancelDeactivate: () => setDeactivating(null),
    confirmDeactivate,
    columns: locationColumns({ translate, nameOf, isExpanded: branches.isExpanded, isLoading: branches.isLoading, toggle: branches.toggle }),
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
      newCity: translate('newCity'),
      table: translate('table'),
      empty: translate(list.search ? 'emptySearch' : 'empty'),
      emptyHint: translate(list.search ? 'emptySearchHint' : 'emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      deactivateTitle: translate(deactivatingCity ? 'deactivateCityTitle' : 'deactivateRegionTitle'),
      deactivateBody: translate(deactivatingCity ? 'deactivateCityBody' : 'deactivateRegionBody', { name: deactivating ? nameOf(deactivating) : '' }),
      deactivateConfirm: translate('actions.deactivate'),
    },
  };
};

export type AdminLocationsView = ReturnType<typeof useAdminLocations>;
