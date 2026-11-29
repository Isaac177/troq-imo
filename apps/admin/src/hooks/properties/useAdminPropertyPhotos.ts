import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { listPropertyPhotos, type PropertyPhoto } from '@/services/properties/photos.api';

export const useAdminPropertyPhotos = (propertyId: string | null) => {
  const { t, i18n } = useTranslation('adminProperties');
  const translate = t as unknown as (key: string) => string;
  const { client } = useSession();
  const [photos, setPhotos] = useState<PropertyPhoto[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPhotos([]);
    if (!propertyId) return;
    let active = true;
    setLoading(true);
    void listPropertyPhotos(client, propertyId).then((result) => {
      if (!active) return;
      setLoading(false);
      setPhotos(result ?? []);
    });
    return () => {
      active = false;
    };
  }, [client, propertyId]);

  return {
    photos,
    loading,
    altFor: (photo: PropertyPhoto) => (i18n.language.startsWith('fr') ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName,
    labels: { title: translate('photos'), empty: translate('noPhotos') },
  };
};
