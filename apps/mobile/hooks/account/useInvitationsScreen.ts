import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { formatDay } from '@mungini/utils';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { acceptInvitation, listInvitations } from '@/services/account/invitations.api';
import type { Invitation } from '@/types/account/sections';

const timeZone = 'Africa/Lubumbashi';

export const useInvitationsScreen = () => {
  const { client, reload } = useSession();
  const { i18n } = useTranslation();
  const { t: tCommon } = useTranslation('common');
  const t = useNamespaceCopy('guest');
  const owner = useNamespaceCopy('owner');
  const [items, setItems] = useState<Invitation[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setFailed(false);
    void listInvitations(client, 1)
      .then((result) => {
        if (!live) return;
        setItems(result.items);
        setTotal(result.total);
        setPage(1);
      })
      .catch(() => {
        if (live) setFailed(true);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [client, reloadKey]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || items.length >= total) return;
    setLoadingMore(true);
    void listInvitations(client, page + 1)
      .then((result) => {
        setItems((current) => [...current, ...result.items.filter((item) => !current.some((known) => known.id === item.id))]);
        setTotal(result.total);
        setPage(result.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [client, items.length, loading, loadingMore, page, total]);

  const accept = useCallback(
    async (id: string) => {
      setAccepting(id);
      setMessage(null);
      try {
        await acceptInvitation(client, id);
        void haptic.confirm();
        setMessage({ tone: 'success', text: t('invitationAccepted') });
        void reload().catch(() => undefined);
        setReloadKey((value) => value + 1);
      } catch (failure) {
        void haptic.failure();
        const city = failure instanceof Error && (failure.message === 'CITY_MISMATCH' || failure.message === 'CITY_VIEW_ONLY');
        setMessage({ tone: 'error', text: t(city ? 'invitationCityError' : 'invitationError') });
      } finally {
        setAccepting(null);
      }
    },
    [client, reload, t],
  );

  const permission = (value: string) => (i18n.exists(`permissionLabels.${value}`, { ns: 'owner' }) ? owner(`permissionLabels.${value}`) : t('invitationOtherPermission'));

  const rows = items.map((item) => ({
    id: item.id,
    owner: item.ownerName,
    expires: formatDay(item.expiresAt, timeZone),
    permissions: item.permissions.map(permission).join(', '),
  }));

  return {
    state: failed ? ('error' as const) : loading ? ('loading' as const) : rows.length === 0 ? ('empty' as const) : ('ready' as const),
    rows,
    accepting,
    message,
    loadingMore,
    loadMore,
    accept: (id: string) => void accept(id),
    retry: () => setReloadKey((value) => value + 1),
    labels: {
      title: t('invitationsTitle'),
      empty: t('invitationsEmpty'),
      expires: t('invitationExpires'),
      permissions: t('invitationPermissions'),
      accept: t('invitationAccept'),
      error: t('invitationError'),
      retry: t('invitationRetry'),
      back: tCommon('back'),
    },
  };
};

export type InvitationsScreenView = ReturnType<typeof useInvitationsScreen>;
