import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { getAd } from '@/services/posts/posts.api';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import type { Post } from '@/types/posts/posts';

export const usePostRecord = () => {
  const { postId = '' } = useParams();
  const labels = usePostLabels();
  const { session, client, city } = useSession();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const owners = session?.owners ?? [];
  const ownerKey = owners.map((owner) => owner.ownerId).join(',');

  const load = useCallback(async (): Promise<boolean> => {
    let code: string | null = null;
    for (const owner of owners) {
      const result = await getAd(client, owner.ownerId, postId);
      if (result.data) {
        setPost(result.data);
        setError(null);
        return true;
      }
      code = result.error;
    }
    setPost(null);
    setError(labels.error(code));
    return false;
  }, [client, postId, ownerKey]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setPost(null);
    void load().catch(() => {
      if (active) setError(labels.error(null));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [load, city]);

  return {
    postId, post, loading, error, labels,
    refresh: async () => {
      await load();
    },
    postHref: `/posts/${encodeURIComponent(postId)}`,
    assistantHref: `/assistant?post=${encodeURIComponent(postId)}`,
    editHref: `/posts/${encodeURIComponent(postId)}/edit`,
    previewHref: `/posts/${encodeURIComponent(postId)}/preview`,
    propertyHref: post ? `/properties/${encodeURIComponent(post.propertyId)}` : '/properties',
  };
};

export type PostRecordView = ReturnType<typeof usePostRecord>;
