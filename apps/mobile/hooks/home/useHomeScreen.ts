import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useCities } from '@/hooks/cities/useCities';
import { listHomeCategories, listHomeListings } from '@/services/home/home.api';
import type { CategoryNode, ListingCard } from '@/types/home/home';
import { useHomeFilters } from '@/hooks/home/useHomeFilters';
import { toCategoryBranches, toHomeCards, toHomeCategories } from '@/utils/home/cards';

export const useHomeScreen = (onCategoriesChange?: (open: boolean) => void) => {
  const { client, city, setCity } = useSession();
  const { t, i18n } = useTranslation('guestShell');
  const { t: tPosts } = useTranslation('guestPosts');
  const { t: tCommon } = useTranslation('common');
  const { t: tMobile } = useTranslation('mobile');
  const { cities } = useCities(client);
  const search = useHomeFilters();
  const { filters } = search;
  const [cityOpen, setCityOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { t: tFilters } = useTranslation('guestFilters');
  useEffect(() => {
    onCategoriesChange?.(categoriesOpen);
    return () => onCategoriesChange?.(false);
  }, [categoriesOpen, onCategoriesChange]);

  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [items, setItems] = useState<ListingCard[]>([]);
  const [tree, setTree] = useState<CategoryNode[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const fetchFirst = useCallback(
    () => Promise.all([listHomeListings(client, 1, language, filters), listHomeCategories(client, language)]),
    [client, language, filters],
  );

  const refresh = useCallback(async () => {
    const [first, categories] = await fetchFirst();
    setItems(first.items);
    setTotal(first.total);
    setPage(1);
    setTree(categories);
    setFailed(false);
  }, [fetchFirst]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    setItems([]);
    void fetchFirst()
      .then(([first, categories]) => {
        if (!active) return;
        setItems(first.items);
        setTotal(first.total);
        setPage(1);
        setTree(categories);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchFirst, city, reloadKey]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || failed || items.length >= total) return;
    setLoadingMore(true);
    void listHomeListings(client, page + 1, language, filters)
      .then((next) => {
        setItems((current) => [...current, ...next.items]);
        setTotal(next.total);
        setPage(next.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [client, failed, filters, items.length, language, loading, loadingMore, page, total]);

  const timeZone = cities.find((item) => item.code === city)?.timezone;
  const copy = useMemo(() => ({ perMonth: tPosts('perMonth'), priceOnRequest: tPosts('priceOnRequest') }), [tPosts]);
  const cards = useMemo(() => toHomeCards(items, language, timeZone, copy), [items, language, timeZone, copy]);
  const categories = useMemo(() => toHomeCategories(tree), [tree]);
  const categoryBranches = useMemo(() => toCategoryBranches(tree), [tree]);

  const state = failed ? 'error' : loading ? 'loading' : cards.length === 0 ? 'empty' : 'ready';

  return {
    state,
    cards,
    categories,
    loadingMore,
    loadMore,
    refresh,
    retry: () => setReloadKey((value) => value + 1),
    cityOptions: cities.map((item) => ({ value: item.code, label: item.name })),
    city,
    cityName: cities.find((item) => item.code === city)?.name ?? '',
    changeCity: (value: string) => {
      setCityOpen(false);
      void setCity(value);
    },
    cityOpen,
    openCity: () => setCityOpen(true),
    closeCity: () => setCityOpen(false),
    filtersOpen,
    openFilters: () => setFiltersOpen(true),
    closeFilters: () => setFiltersOpen(false),
    advanced: search.advanced,
    advancedCount: search.advancedCount,
    applyAdvanced: search.applyAdvanced,
    categoriesOpen,
    openCategories: () => setCategoriesOpen(true),
    closeCategories: () => setCategoriesOpen(false),
    categoryBranches,
    category: search.category,
    toggleCategory: search.toggleCategory,
    pickCategory: (code: string | null) => {
      setCategoriesOpen(false);
      search.selectCategory(code);
    },
    draft: search.draft,
    setDraft: search.setDraft,
    submitSearch: search.submit,
    filtered: search.filtered,
    labels: {
      appName: tCommon('appName'),
      heading: t('homeHeading'),
      empty: search.filtered ? t('emptyCategory') : t('emptyHome'),
      allCategories: t('allCategories'),
      filters: tFilters('title'),
      back: tCommon('back'),
      searchPlaceholder: t('searchPlaceholder'),
      find: t('find'),
      close: tCommon('close'),
      notifications: tMobile('tabs.notifications'),
      noPhoto: t('noPhoto'),
      error: tPosts('error'),
      retry: tCommon('retry'),
      chooseCity: t('chooseCity'),
    },
  };
};

export type HomeScreenView = ReturnType<typeof useHomeScreen>;
