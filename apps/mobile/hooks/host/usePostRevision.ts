import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { cancelRevision, createRevision, getRevision, listRevisions, updateRevision } from '@/services/host/revisions.api';
import type { HostPost } from '@/types/host/posts';
import type { HostRevision, HostRevisionUpdateBody } from '@/types/host/revisions';

type Props = { ownerId: string; post: HostPost | null; onLoaded: (revision: HostRevision) => void };

export const usePostRevision = ({ ownerId, post, onLoaded }: Props) => {
  const { client } = useSession();
  const labels = useHostLabels();
  const live = post?.status === 'LIVE';
  const postId = post?.id ?? null;
  const postVersion = post?.version ?? 0;
  const [revision, setRevision] = useState<HostRevision | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!live || !postId) return;
    let active = true;
    setLoading(true);
    setError(null);
    void (async () => {
      const page = await listRevisions(client, ownerId, postId);
      const pending = page.data?.items.find((item) => item.status === 'PENDING');
      const detail = pending ? await getRevision(client, ownerId, postId, pending.id) : await createRevision(client, ownerId, postId, { expectedOfferVersion: postVersion });
      if (!active) return;
      if (detail.data) {
        setRevision(detail.data);
        onLoaded(detail.data);
      } else setError(labels.error(detail.error));
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [client, ownerId, postId, live]);

  const refresh = useCallback(async () => {
    if (!revision || !postId) return;
    const result = await getRevision(client, ownerId, postId, revision.id);
    if (result.data) setRevision(result.data);
  }, [client, ownerId, postId, revision?.id]);

  const save = async (body: Omit<HostRevisionUpdateBody, 'expectedVersion'>): Promise<HostRevision | null> => {
    if (!revision || !postId) return null;
    const result = await updateRevision(client, ownerId, postId, revision.id, { ...body, expectedVersion: revision.version });
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return null;
    }
    setRevision(result.data);
    return result.data;
  };

  const cancel = async (): Promise<boolean> => {
    if (!revision || !postId) return false;
    const result = await cancelRevision(client, ownerId, postId, revision.id, revision.version);
    if (result.error) {
      setError(labels.error(result.error));
      return false;
    }
    setRevision(null);
    return true;
  };

  return { live, revision, loading, error, refresh, save, cancel };
};

export type PostRevisionView = ReturnType<typeof usePostRevision>;
