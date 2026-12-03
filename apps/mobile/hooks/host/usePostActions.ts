import { useCallback, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { runPostAction } from '@/services/host/posts.api';
import type { HostPost, HostPostAction } from '@/types/host/posts';
import { allowedActions, needsConfirm } from '@/utils/host/postActions';

type Props = { ownerId: string; onDone: (action: HostPostAction, post: HostPost) => void };

export const usePostActions = ({ ownerId, onDone }: Props) => {
  const { client } = useSession();
  const { t } = useTranslation('mobileHost');
  const labels = useHostLabels();
  const [target, setTarget] = useState<HostPost | null>(null);
  const [pendingAction, setPendingAction] = useState<HostPostAction | null>(null);
  const [listing, setListing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (post: HostPost, action: HostPostAction) => {
      setBusy(true);
      setError(null);
      const result = await runPostAction(client, ownerId, post.id, action, post.version);
      setBusy(false);
      setPendingAction(null);
      if (result.error || !result.data) {
        void haptic.failure();
        setError(labels.error(result.error));
        return;
      }
      void haptic.confirm();
      setTarget(null);
      setListing(false);
      onDone(action, { ...post, status: result.data.status, version: result.data.version });
    },
    [client, ownerId, onDone, labels],
  );

  const request = (post: HostPost, action: HostPostAction) => {
    setError(null);
    setListing(false);
    setTarget(post);
    if (needsConfirm(action)) setPendingAction(action);
    else void execute(post, action);
  };

  return {
    target,
    visible: listing || pendingAction !== null,
    pendingAction,
    busy,
    error,
    open: (post: HostPost) => {
      setError(null);
      setPendingAction(null);
      setListing(true);
      setTarget(post);
    },
    actionsFor: (post: HostPost) => allowedActions(post.status),
    request,
    confirm: () => {
      if (target && pendingAction) void execute(target, pendingAction);
    },
    dismiss: () => {
      setListing(false);
      setTarget(null);
      setPendingAction(null);
      setError(null);
    },
    actionLabel: (action: HostPostAction) => t(`actions.${action}`),
    confirmTitle: pendingAction === 'remove' ? t('actions.confirmRemoveTitle') : t('actions.confirmPauseTitle'),
    confirmText: pendingAction === 'remove' ? t('actions.confirmRemoveText') : t('actions.confirmPauseText'),
    cancelLabel: t('actions.cancel'),
  };
};

export type PostActionsView = ReturnType<typeof usePostActions>;
