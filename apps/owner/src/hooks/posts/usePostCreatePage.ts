import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { usePostCreate } from '@/hooks/posts/usePostCreate';
import { getProperty } from '@/services/properties/propertyDetail.api';
import type { Post } from '@/types/posts/posts';

export const usePostCreatePage = () => {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { session, client } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const backHref = propertyId ? `/properties/${encodeURIComponent(propertyId)}` : '/posts';

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    if (!propertyId) return;
    let active = true;
    void getProperty(client, propertyId).then((result) => {
      if (active && result.data) setOwnerId(result.data.ownerId);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, propertyId]);

  const create = usePostCreate({
    open: true,
    ownerId,
    presetPropertyId: propertyId,
    draftParam: params.get('draft'),
    onDraftChange: (id) => setParams(id ? { draft: id } : {}, { replace: true }),
    onOwnerChange: setOwnerId,
    onCreated: (post: Post) => navigate(`/posts/${encodeURIComponent(post.id)}`, { replace: true }),
  });

  return {
    create, backHref, ownerId, setOwnerId, owners, lockedOwner: Boolean(propertyId) || Boolean(create.draft.draftId),
    cancel: () => navigate(backHref),
  };
};
