import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useDebouncedValue, type SelectOption } from '@mungini/ui-web';
import { formatDateTime } from '@mungini/utils';
import { listAmenities, listAmenityGroups, listCities } from '@/services/amenities/amenities.api';
import { amenityColumns, groupColumns } from './catalogColumns';
import { useCatalogEditor } from './useCatalogEditor';
import { CATALOG_STATUSES, type AdminAmenity, type AdminAmenityGroup, type CatalogFilters, type CatalogTab } from '@/types/amenities/amenities';

const PAGE_SIZE = 10;
const OPTIONS_PAGE_SIZE = 100;

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

const readFilters = (): CatalogFilters => {
  const params = new URLSearchParams(window.location.search);
  const status = params.get('status');
  const page = Number(params.get('page'));
  return {
    tab: params.get('tab') === 'groups' ? 'groups' : 'amenities',
    search: params.get('q') ?? '',
    status: status === 'ACTIVE' || status === 'RETIRED' ? status : 'all',
    group: params.get('group') ?? '',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
};

export const useAdminAmenities = () => {
  const { t, i18n } = useTranslation('adminAmenities');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client, city } = useSession();
  const [initial] = useState(readFilters);
  const [tab, setTab] = useState<CatalogTab>(initial.tab);
  const [status, setStatus] = useState(initial.status);
  const [group, setGroup] = useState(initial.group);
  const [page, setPage] = useState(initial.page);
  const [searchInput, setSearchInput] = useState(initial.search);
  const search = useDebouncedValue(searchInput, 250);
  const appliedSearch = useRef(initial.search);
  const [amenities, setAmenities] = useState<AdminAmenity[]>([]);
  const [amenityTotal, setAmenityTotal] = useState(0);
  const [amenityLoading, setAmenityLoading] = useState(true);
  const [amenityError, setAmenityError] = useState<string | null>(null);
  const [groups, setGroups] = useState<AdminAmenityGroup[]>([]);
  const [groupTotal, setGroupTotal] = useState(0);
  const [groupLoading, setGroupLoading] = useState(true);
  const [groupError, setGroupError] = useState<string | null>(null);
  const [groupItems, setGroupItems] = useState<AdminAmenityGroup[]>([]);
  const [groupOptionsError, setGroupOptionsError] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const locale = i18n.language.startsWith('fr') ? 'fr' : 'en';

  useEffect(() => {
    if (search === appliedSearch.current) return;
    appliedSearch.current = search;
    setPage(1);
  }, [search]);

  useEffect(() => {
    const url = new URL(window.location.href);
    const values: Record<string, string> = { tab, status, group, page: String(page), q: search };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, '', url);
  }, [tab, status, group, page, search]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  useEffect(() => {
    let active = true;
    setAmenityLoading(true);
    setAmenityError(null);
    void listAmenities(client, { locale, search, status: status === 'all' ? '' : status, groupCode: group, page: tab === 'amenities' ? page : 1, pageSize: PAGE_SIZE }).then((result) => {
      if (!active) return;
      setAmenityLoading(false);
      if (result.error || !result.data) {
        setAmenityError(result.error);
        setAmenities([]);
        setAmenityTotal(0);
        return;
      }
      setAmenities(result.data.items);
      setAmenityTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setAmenityLoading(false);
      setAmenityError('INTERNAL_ERROR');
      setAmenities([]);
      setAmenityTotal(0);
    });
    return () => {
      active = false;
    };
  }, [client, city, locale, search, status, group, page, tab, refreshToken]);

  useEffect(() => {
    let active = true;
    setGroupLoading(true);
    setGroupError(null);
    void listAmenityGroups(client, { locale, search, status: status === 'all' ? '' : status, page: tab === 'groups' ? page : 1, pageSize: PAGE_SIZE }).then((result) => {
      if (!active) return;
      setGroupLoading(false);
      if (result.error || !result.data) {
        setGroupError(result.error);
        setGroups([]);
        setGroupTotal(0);
        return;
      }
      setGroups(result.data.items);
      setGroupTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setGroupLoading(false);
      setGroupError('INTERNAL_ERROR');
      setGroups([]);
      setGroupTotal(0);
    });
    return () => {
      active = false;
    };
  }, [client, city, locale, search, status, page, tab, refreshToken]);

  useEffect(() => {
    let active = true;
    setGroupOptionsError(null);
    void listAmenityGroups(client, { locale, search: '', status: '', page: 1, pageSize: OPTIONS_PAGE_SIZE }).then((result) => {
      if (!active) return;
      if (result.error || !result.data) {
        setGroupItems([]);
        setGroupOptionsError(translate('errors.groupsLoadFailed'));
        return;
      }
      setGroupItems(result.data.items);
    }).catch(() => {
      if (!active) return;
      setGroupItems([]);
      setGroupOptionsError(translate('errors.groupsLoadFailed'));
    });
    return () => {
      active = false;
    };
  }, [client, city, locale, refreshToken, translate]);

  useEffect(() => {
    if (amenityLoading || amenityError || amenities.length > 0 || amenityTotal === 0 || page <= 1) return;
    setPage((value) => value - 1);
  }, [amenityLoading, amenityError, amenities.length, amenityTotal, page]);

  useEffect(() => {
    if (groupLoading || groupError || groups.length > 0 || groupTotal === 0 || page <= 1) return;
    setPage((value) => value - 1);
  }, [groupLoading, groupError, groups.length, groupTotal, page]);

  const changeTab = (value: string) => {
    const next: CatalogTab = value === 'groups' ? 'groups' : 'amenities';
    if (next === tab) return;
    appliedSearch.current = '';
    setTab(next);
    setSearchInput('');
    setStatus('all');
    setGroup('');
    setPage(1);
  };

  const changeStatus = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const changeGroup = (value: string) => {
    setGroup(value);
    setPage(1);
  };

  const groupName = (code: string) => groupItems.find((item) => item.code === code)?.name ?? code;
  const statusLabel = (active: boolean) => translate(active ? 'states.ACTIVE' : 'states.RETIRED');
  const groupSelectOptions: SelectOption[] = groupItems.map((item) => ({ value: item.code, label: item.name }));
  const onSaved = () => {
    setNotice(translate('saved'));
    setRefreshToken((value) => value + 1);
  };
  const editor = useCatalogEditor({ groupOptions: groupSelectOptions, onSaved });
  const activeError = tab === 'amenities' ? amenityError : groupError;
  const forbidden = isFailureCode(activeError);
  const isLoading = tab === 'amenities' ? amenityLoading : groupLoading;

  return {
    tab,
    changeTab,
    search: searchInput,
    setSearch: setSearchInput,
    status,
    changeStatus,
    group,
    changeGroup,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    amenities,
    amenityTotal,
    groups,
    groupTotal,
    loading: isLoading,
    error: forbidden ? null : activeError ? translate('errors.generic') : null,
    forbidden,
    notice,
    editor,
    groupOptionsError,
    openCreate: tab === 'amenities' ? editor.openCreateAmenity : editor.openCreateGroup,
    openEditAmenity: editor.openEditAmenity,
    openEditGroup: editor.openEditGroup,
    statusLabel,
    amenityColumns: amenityColumns({ translate, statusLabel, formatTimestamp: (value) => formatDateTime(value, timezone), groupName }),
    groupColumns: groupColumns({ translate, statusLabel, formatTimestamp: (value) => formatDateTime(value, timezone) }),
    tabItems: [
      { value: 'amenities', label: translate('tabs.amenities'), count: amenityTotal },
      { value: 'groups', label: translate('tabs.groups'), count: groupTotal },
    ],
    statusOptions: [
      { value: 'all', label: translate('allStatuses') },
      ...CATALOG_STATUSES.map((value) => ({ value, label: translate(`states.${value}`) })),
    ],
    groupFilterOptions: [{ value: 'all', label: translate('allGroups') }, ...groupSelectOptions],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      tabsLabel: translate('tabsLabel'),
      search: translate(tab === 'amenities' ? 'searchAmenities' : 'searchGroups'),
      status: translate('status'),
      group: translate('group'),
      newItem: translate(tab === 'amenities' ? 'newAmenity' : 'newGroup'),
      amenitiesSection: translate('tabs.amenities'),
      groupsSection: translate('tabs.groups'),
      empty: translate(tab === 'amenities' ? 'emptyAmenities' : 'emptyGroups'),
      emptyHint: translate(tab === 'amenities' ? 'emptyAmenitiesHint' : 'emptyGroupsHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
    },
  };
};

export type AdminAmenitiesView = ReturnType<typeof useAdminAmenities>;
