import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { trackActivity, useSession } from '@mungini/session';
import { formatNumber } from '@mungini/utils';
import { useCardCopy } from '@/hooks/home/useCardCopy';
import { homePageSize, listHomeCategories, listHomeListings } from '@/services/home/home.api';
import type { AdvancedFilters, CategoryNode, HomeFilters, ListingCard } from '@/types/home/home';
import { countAdvancedFilters, emptyAdvancedFilters } from '@/utils/home/advancedFilters';
import { toHomeCards } from '@/utils/home/cards';
import { findCategory, toCategoryChoices } from '@/utils/home/categoryNode';

const typingDelay = 350;

export const useSearchScreen = (onClose: () => void) => {
  const { client, city } = useSession();
  const { t, i18n } = useTranslation('guestShell');
  const { t: tFilters } = useTranslation('guestFilters');
  const { t: tPosts } = useTranslation('guestPosts');
  const { t: tCommon } = useTranslation('common');
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [advanced, setAdvanced] = useState<AdvancedFilters>(emptyAdvancedFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [tree, setTree] = useState<CategoryNode[]>([]);
  const [items, setItems] = useState<ListingCard[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const filters: HomeFilters = useMemo(() => ({ ...advanced, query, category }), [advanced, query, category]);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(draft.trim()), typingDelay);
    return () => clearTimeout(timer);
  }, [draft]);

  useEffect(() => {
    if (!query || loading) return;
    trackActivity({ kind: 'search', screen: 'search', query, props: { results: total } });
  }, [query, loading]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  useEffect(() => {
    let active = true;
    void listHomeCategories(client, language)
      .then((nodes) => {
        if (active) setTree(nodes);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, language]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    void listHomeListings(client, 1, language, filters)
      .then((first) => {
        if (!active) return;
        setItems(first.items);
        setTotal(first.total);
        setPage(1);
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
  }, [client, city, language, filters, reloadKey]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || failed || page * homePageSize >= total) return;
    setLoadingMore(true);
    void listHomeListings(client, page + 1, language, filters)
      .then((next) => {
        setItems((current) => [...current, ...next.items]);
        setTotal(next.total);
        setPage(next.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [client, failed, filters, language, loading, loadingMore, page, total]);

  const copy = useCardCopy();
  const cards = useMemo(() => toHomeCards(items, language, copy), [items, language, copy]);
  const roots = useMemo(() => tree.map((node) => ({ code: node.path, name: node.shortName ?? node.name, icon: node.icon, imageUrl: node.imageUrl ?? null, count: node.listingCount })), [tree]);
  const selected = useMemo(() => (category ? findCategory(tree, category) : null), [tree, category]);
  const rootCode = useMemo(() => tree.find((node) => category !== null && (node.path === category || findCategory(node.children, category) !== null))?.path ?? null, [tree, category]);
  const rootNode = useMemo(() => (rootCode ? findCategory(tree, rootCode) : null), [tree, rootCode]);
  const children = useMemo(() => (rootNode ? toCategoryChoices(rootNode) : []), [rootNode]);
  const activeCount = countAdvancedFilters(advanced) + (category ? 1 : 0);
  const searched = query !== '' || activeCount > 0;

  const pickRoot = (code: string | null) => setCategory(code);
  const pickChild = (code: string) => setCategory(category === code ? rootCode : code);
  const reset = () => {
    setDraft('');
    setQuery('');
    setCategory(null);
    setAdvanced(emptyAdvancedFilters);
  };

  return {
    draft,
    setDraft,
    submit: () => setQuery(draft.trim()),
    clearDraft: () => setDraft(''),
    state: failed ? ('error' as const) : loading ? ('loading' as const) : cards.length === 0 ? ('empty' as const) : ('ready' as const),
    cards,
    loadingMore,
    loadMore,
    retry: () => setReloadKey((value) => value + 1),
    roots,
    children,
    category,
    rootCode,
    selectedName: selected?.name ?? '',
    pickRoot,
    pickChild,
    advanced,
    applyAdvanced: setAdvanced,
    activeCount,
    searched,
    reset,
    filtersOpen,
    openFilters: () => setFiltersOpen(true),
    closeFilters: () => setFiltersOpen(false),
    labels: {
      back: tCommon('back'),
      clear: tCommon('close'),
      find: t('find'),
      placeholder: t('searchPlaceholder'),
      all: t('allCategories'),
      filters: tFilters('title'),
      clearAll: tFilters('clearAll'),
      noPhoto: t('noPhoto'),
      error: tPosts('error'),
      retry: tCommon('retry'),
      empty: searched ? tFilters('noResults') : t('emptyHome'),
      results: tFilters('results', { count: total, total: formatNumber(total, language) }),
    },
    total,
  };
};

export type SearchScreenView = ReturnType<typeof useSearchScreen>;
