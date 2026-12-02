import { useEffect, useRef, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDay } from '@mungini/utils';
import { useCities } from '@/hooks/cities/useCities';
import {
  createWishlist,
  favoritesPageSize,
  listWishlistItems,
  listWishlists,
  removeWishlistItem,
} from '@/services/favorites/favorites.api';
import type {
  SavedItemRowModel,
  SavedPaginationModel,
  WishlistItemPage,
  WishlistPage,
} from '@/types/favorites/favorites';

const nameLimit = 80;

export const useSavedScreen = () => {
  const { client, status, city } = useSession();
  const { t, i18n } = useTranslation('guest');
  const { t: tMobile } = useTranslation('mobile');
  const { cities } = useCities(client);
  const [listPage, setListPage] = useState(1);
  const [itemPage, setItemPage] = useState(1);
  const [lists, setLists] = useState<WishlistPage | null>(null);
  const [items, setItems] = useState<WishlistItemPage | null>(null);
  const [selected, setSelected] = useState('');
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [removingId, setRemovingId] = useState('');
  const [loadingLists, setLoadingLists] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [listsFailed, setListsFailed] = useState(false);
  const [itemsFailed, setItemsFailed] = useState(false);
  const [actionError, setActionError] = useState('');
  const settleRefresh = useRef<(() => void) | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setListPage(1);
    setItemPage(1);
    setSelected('');
  }, [city]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    let active = true;
    setLoadingLists(true);
    setListsFailed(false);
    void listWishlists(client, listPage)
      .then((result) => {
        if (!active) return;
        setLists(result);
        setSelected((current) =>
          result.items.some((list) => list.id === current) ? current : result.items[0]?.id ?? '',
        );
      })
      .catch(() => {
        if (active) setListsFailed(true);
      })
      .finally(() => {
        if (!active) return;
        setLoadingLists(false);
        settleRefresh.current?.();
        settleRefresh.current = null;
      });
    return () => {
      active = false;
    };
  }, [client, status, city, listPage, refreshKey]);

  useEffect(() => {
    if (loadingLists || listsFailed || !lists || listPage <= 1) return;
    if (lists.items.length === 0 && lists.total > 0) setListPage(listPage - 1);
  }, [loadingLists, listsFailed, lists, listPage]);

  useEffect(() => {
    if (status !== 'authenticated' || !selected) {
      setItems(null);
      return;
    }
    let active = true;
    setLoadingItems(true);
    setItemsFailed(false);
    void listWishlistItems(client, selected, itemPage, i18n.language)
      .then((result) => {
        if (active) setItems(result);
      })
      .catch(() => {
        if (active) setItemsFailed(true);
      })
      .finally(() => {
        if (!active) return;
        setLoadingItems(false);
        settleRefresh.current?.();
        settleRefresh.current = null;
      });
    return () => {
      active = false;
    };
  }, [client, status, selected, itemPage, i18n.language, refreshKey]);

  useEffect(() => {
    if (loadingItems || itemsFailed || !items || itemPage <= 1) return;
    if (items.items.length === 0 && items.total > 0) setItemPage(itemPage - 1);
  }, [loadingItems, itemsFailed, items, itemPage]);

  const selectList = (value: string) => {
    if (value === selected) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelected(value);
    setItemPage(1);
    setItems(null);
    setLoadingItems(true);
    setActionError('');
  };

  const changeListPage = (value: number) => {
    if (value < 1) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setListPage(value);
  };

  const changeItemPage = (value: number) => {
    if (value < 1) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setItemPage(value);
  };

  const create = async () => {
    const trimmed = name.trim();
    if (!trimmed || creating) return;
    setCreating(true);
    setActionError('');
    try {
      const created = await createWishlist(client, trimmed);
      setName('');
      setListPage(1);
      setSelected(created.id);
      setItemPage(1);
      setRefreshKey((value) => value + 1);
    } catch {
      setActionError(t('errorGeneric'));
    } finally {
      setCreating(false);
    }
  };

  const remove = async (propertyId: string) => {
    if (!selected || removingId) return;
    setRemovingId(propertyId);
    setActionError('');
    try {
      await removeWishlistItem(client, selected, propertyId);
      setRefreshKey((value) => value + 1);
    } catch {
      setActionError(t('errorGeneric'));
    } finally {
      setRemovingId('');
    }
  };

  const reload = () => {
    setRefreshKey((value) => value + 1);
  };

  const refresh = () =>
    new Promise<void>((resolve) => {
      settleRefresh.current = resolve;
      reload();
    });

  const cityName = cities.find((item) => item.code === city)?.name ?? city;
  const timezone = cities.find((item) => item.code === city)?.timezone ?? 'UTC';
  const savedOnLabel = tMobile('favorites.savedOn');

  const rows: SavedItemRowModel[] = (items?.items ?? []).map((item, index) => ({
    propertyId: item.propertyId,
    name: item.name,
    meta: `${cityName} · ${savedOnLabel} ${formatDay(item.addedAt, timezone)}`,
    last: index === (items?.items.length ?? 0) - 1,
    removing: removingId === item.propertyId,
    removeLabel: t('favoritesRemove'),
    onRemove: () => {
      void remove(item.propertyId);
    },
  }));

  const trimmedName = name.trim();

  const listPagination: SavedPaginationModel = {
    page: listPage,
    pageCount: Math.max(1, Math.ceil((lists?.total ?? 0) / favoritesPageSize)),
    disabled: loadingLists,
    onPageChange: changeListPage,
    pageLabel: t('invitationPage'),
    previousLabel: t('invitationPrevious'),
    nextLabel: t('invitationNext'),
    canPrevious: listPage > 1 && !loadingLists,
    canNext: Boolean(lists && listPage * favoritesPageSize < lists.total) && !loadingLists,
    onPrevious: () => changeListPage(listPage - 1),
    onNext: () => changeListPage(listPage + 1),
  };

  const itemPagination: SavedPaginationModel = {
    page: itemPage,
    pageCount: Math.max(1, Math.ceil((items?.total ?? 0) / favoritesPageSize)),
    disabled: loadingItems,
    onPageChange: changeItemPage,
    pageLabel: t('invitationPage'),
    previousLabel: t('invitationPrevious'),
    nextLabel: t('invitationNext'),
    canPrevious: itemPage > 1 && !loadingItems,
    canNext: Boolean(items && itemPage * favoritesPageSize < items.total) && !loadingItems,
    onPrevious: () => changeItemPage(itemPage - 1),
    onNext: () => changeItemPage(itemPage + 1),
  };

  return {
    status,
    name,
    changeName: setName,
    create: () => {
      void create();
    },
    creating,
    canCreate: trimmedName.length > 0 && trimmedName.length <= nameLimit,
    nameTooLong: trimmedName.length > nameLimit,
    listsFailed,
    loadingLists,
    listOptions: (lists?.items ?? []).map((list) => ({ value: list.id, label: list.name })),
    selected,
    selectedName: lists?.items.find((list) => list.id === selected)?.name ?? '',
    selectList,
    loadingItems,
    itemsFailed,
    rows,
    emptyItems: items !== null && items.items.length === 0,
    actionError,
    refresh,
    retry: reload,
    showListPagination: Boolean(lists && lists.total > favoritesPageSize),
    showItemPagination: Boolean(items && items.total > favoritesPageSize),
    listPagination,
    itemPagination,
    labels: {
      title: t('favoritesTitle'),
      name: t('favoritesName'),
      create: t('favoritesCreate'),
      lists: tMobile('favorites.lists'),
      nameTooLong: tMobile('favorites.nameTooLong'),
      emptyLists: t('favoritesEmpty'),
      emptyItems: t('favoritesNoItems'),
      loading: t('favoritesLoading'),
      error: t('errorGeneric'),
      retry: tMobile('favorites.retry'),
      signedOut: t('signInSubtitle'),
    },
  };
};
