import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { useAuthGate } from '@/hooks/auth/useAuthGate';
import { getFollow, setFollow } from '@/services/sellers/follow.api';

type Copy = (key: string) => string;

export const useSellerFollow = (ownerId: string, initialFollowers: number) => {
  const { client, status } = useSession();
  const { i18n } = useTranslation();
  const gate = useAuthGate();
  const t = i18n.getFixedT(i18n.language, 'guestSeller') as unknown as Copy;
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState(initialFollowers);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status !== 'authenticated') {
      setFollowing(false);
      return;
    }
    let live = true;
    void getFollow(client, ownerId)
      .then((state) => {
        if (!live || !state) return;
        setFollowing(state.following);
        setFollowers(state.followers);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, ownerId, status]);

  const apply = useCallback(
    async (next: boolean) => {
      setBusy(true);
      try {
        const state = await setFollow(client, ownerId, next);
        if (!state) throw new Error('follow failed');
        setFollowing(state.following);
        setFollowers(state.followers);
        toast({ title: t(state.following ? 'followed' : 'unfollowed'), tone: 'success' });
      } catch {
        toast({ title: t('followFailed'), tone: 'danger' });
      } finally {
        setBusy(false);
      }
    },
    [client, ownerId, t],
  );

  return {
    following,
    followers,
    busy,
    toggle: () => {
      gate.require({ kind: 'follow', action: () => void apply(!following) });
    },
    labels: { follow: t('follow'), following: t('following'), unfollow: t('unfollow') },
  };
};
