import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { attachPropertyPhotos } from '@/services/posts/posts.api';
import { listMedia, type PropertyMedia } from '@/services/properties/properties.api';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post; open: boolean; onAttached: () => Promise<void> };

export const usePostPropertyPhotos = ({ post, open, onAttached }: Props) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const [photos, setPhotos] = useState<PropertyMedia[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setSelected([]);
    setError(null);
    setLoading(true);
    void listMedia(client, post.propertyId).then((result) => {
      if (active) setPhotos((result.data ?? []).filter((photo) => photo.status === 'READY'));
    }).catch(() => {
      if (active) setError(labels.error(null));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [client, post.propertyId, open]);

  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  const attach = async (): Promise<boolean> => {
    setBusy(true);
    setError(null);
    try {
      const result = await attachPropertyPhotos(client, post.ownerId, post.id, selected);
      if (result.error) {
        setError(labels.error(result.error));
        return false;
      }
      await onAttached();
      return true;
    } catch {
      setError(labels.error(null));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return {
    photos, selected, toggle, loading, busy, error, attach,
    altFor: (photo: PropertyMedia) => (labels.language === 'fr' ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName,
    t: labels.translate,
  };
};
