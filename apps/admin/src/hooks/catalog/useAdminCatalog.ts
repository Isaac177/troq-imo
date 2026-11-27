import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { SelectOption } from '@mungini/ui-web';
import { listCatalogCities, listCatalogHosts, listCategories } from '@/services/catalog/catalog.api';
import { useCatalogParams } from './useCatalogParams';
import type { CatalogCategory, CatalogHost } from '@/types/catalog/catalog';

export const useAdminCatalog = () => {
  const { t, i18n } = useTranslation('adminCatalog');
  const translate = t as unknown as (key: string) => string;
  const { client, city } = useSession();
  const { tab, setTab } = useCatalogParams();
  const [hosts, setHosts] = useState<CatalogHost[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [timezone, setTimezone] = useState('UTC');
  const [refreshToken, setRefreshToken] = useState(0);
  const french = i18n.language.startsWith('fr');

  useEffect(() => {
    let active = true;
    void Promise.all([
      listCatalogHosts(client),
      listCategories(client, { search: '', status: '', page: 1, pageSize: 100 }),
      listCatalogCities(client),
    ]).then(([hostResult, categoryResult, cityResult]) => {
      if (!active) return;
      if (hostResult.data) setHosts(hostResult.data);
      if (categoryResult.data) setCategories(categoryResult.data.items);
      const match = cityResult.data?.find((item) => item.code === city);
      if (match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city, refreshToken]);

  const categoryName = (category: CatalogCategory) => (french ? category.nameFr : category.nameEn) || category.nameEn || category.nameFr;
  const categoryNameOf = (code: string) => {
    const match = categories.find((item) => item.code === code);
    return match ? categoryName(match) : code;
  };
  const hostNameOf = (hostId: string) => hosts.find((host) => host.id === hostId)?.displayName ?? hostId;

  const categoryChoices: SelectOption[] = categories.map((category) => ({ value: category.code, label: categoryName(category) }));
  const hostChoices: SelectOption[] = hosts.map((host) => ({ value: host.id, label: host.displayName }));

  return {
    tab,
    setTab,
    timezone,
    french,
    categories,
    categoryFilterOptions: [{ value: 'ALL', label: translate('allCategories') }, ...categoryChoices],
    hostChoices,
    hostFilterOptions: [{ value: 'ALL', label: translate('allHosts') }, ...hostChoices],
    categoryNameOf,
    hostNameOf,
    reload: () => setRefreshToken((value) => value + 1),
    tabItems: [
      { value: 'categories', label: translate('tabs.categories') },
      { value: 'templates', label: translate('tabs.templates') },
    ],
    labels: {
      tabs: translate('tabs.label'),
    },
  };
};

export type AdminCatalogView = ReturnType<typeof useAdminCatalog>;
