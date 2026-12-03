import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatNumber } from '@mungini/utils';
import { useCardCopy } from '@/hooks/home/useCardCopy';
import { homePageSize, listHomeCategories, listHomeListings } from '@/services/home/home.api';
import type { AdvancedFilters, CategoryNode, HomeFilters, ListingCard } from '@/types/home/home';
import { countAdvancedFilters, emptyAdvancedFilters } from '@/utils/home/advancedFilters';
import { toHomeCards } from '@/utils/home/cards';
import { findCategory, toCategoryChoices } from '@/utils/home/categoryNode';

export const useCategoryScreen = (code: string, onClose: () => void) => {
  const { client } = useSession();
  const { t, i18n } = useTranslation('mobile');
  const { t: tPosts } = useTranslation('guestPosts');
  const { t: tShell } = useTranslation('guestShell');
  const { t: tFilters } = useTranslation('guestFilters');
  const { t: tCommon } = useTranslation('common');
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [node, setNode] = useState<CategoryNode | null>(null);
  const [items, setItems] = useState<ListingCard[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [advanced, setAdvanced] = useState<AdvancedFilters>(emptyAdvancedFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filters: HomeFilters = useMemo(() => ({ ...advanced, query: '', category: code }), [advanced, code]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  useEffect(() => {
    let active = true;
    setFailed(false);
    setNode(null);
    setItems([]);
    void Promise.all([listHomeCategories(client, language), listHomeListings(client, 1, language, filters)])
      .then(([tree, listings]) => {
        if (!active) return;
        const found = findCategory(tree, code);
        if (!found) {
          setFailed(true);
          return;
        }
        setNode(found);
        setItems(listings.items);
        setTotal(listings.total);
        setPage(1);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [client, code, filters, language, reloadKey]);

  const loadMore = useCallback(() => {
    if (!node || loadingMore || page * homePageSize >= total) return;
    setLoadingMore(true);
    void listHomeListings(client, page + 1, language, filters)
      .then((next) => {
        setItems((current) => [...current, ...next.items]);
        setTotal(next.total);
        setPage(next.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [client, filters, language, loadingMore, node, page, total]);

  const copy = useCardCopy();
  const cards = useMemo(() => toHomeCards(items, language, copy), [items, language, copy]);
  const children = useMemo(() => (node ? toCategoryChoices(node) : []), [node]);

  return {
    state: failed ? ('error' as const) : node ? ('ready' as const) : ('loading' as const),
    name: node?.name ?? '',
    children,
    cards,
    loadingMore,
    loadMore,
    retry: () => setReloadKey((value) => value + 1),
    advanced,
    advancedCount: countAdvancedFilters(advanced),
    applyAdvanced: setAdvanced,
    filtersOpen,
    openFilters: () => setFiltersOpen(true),
    closeFilters: () => setFiltersOpen(false),
    labels: {
      back: tCommon('back'),
      retry: tCommon('retry'),
      error: tPosts('error'),
      noPhoto: tShell('noPhoto'),
      empty: countAdvancedFilters(advanced) > 0 ? tFilters('noResults') : tShell('emptyCategory'),
      filters: tFilters('title'),
      subcategories: t('categories.subcategories'),
      results: tFilters('results', { count: total, total: formatNumber(total, language) }),
    },
  };
};

export type CategoryScreenView = ReturnType<typeof useCategoryScreen>;
