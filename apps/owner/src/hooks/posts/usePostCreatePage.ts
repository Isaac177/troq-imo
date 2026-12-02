import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { createAd } from '@/services/posts/posts.api';
import { getProperty } from '@/services/properties/propertyDetail.api';
import { useListingForm } from '@/hooks/posts/useListingForm';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { emptySeed } from '@/types/posts/listingForm';

const SEED_LANGUAGE = (language: string) => (language.startsWith('fr') ? 'fr' : 'en');

export const usePostCreatePage = () => {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const labels = usePostLabels();
  const { session, client } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useListingForm({ seed: emptySeed(SEED_LANGUAGE(labels.language)) });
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
    return () => { active = false; };
  }, [client, propertyId]);

  const submit = async () => {
    setBusy(true);
    setError(null);
    const result = await createAd(client, ownerId, { ...form.createBody(), ...(propertyId ? { propertyId } : {}) });
    setBusy(false);
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return;
    }
    navigate(`/posts/${encodeURIComponent(result.data.id)}/edit`, { replace: true });
  };

  return {
    form, labels, backHref, ownerId, setOwnerId, owners, lockedOwner: Boolean(propertyId),
    busy, error, submit, cancel: () => navigate(backHref),
  };
};

export type PostCreatePageView = ReturnType<typeof usePostCreatePage>;
