import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { listMedia, type PropertyMedia } from '@/services/properties/properties.api';

type Options = {
  propertyId: string;
  open: boolean;
  attach: (propertyMediaIds: string[]) => Promise<string | null>;
  onAttached: () => Promise<void> | void;
};

export const usePropertyPhotoPicker = ({ propertyId, open, attach, onAttached }: Options) => {
  const { t, i18n } = useTranslation('ownerMedia');
  const translate = t as unknown as (key: string) => string;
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
    void listMedia(client, propertyId)
      .then((result) => {
        if (!active) return;
        if (result.error) setError(translate('errorGeneric'));
        setPhotos((result.data ?? []).filter((photo) => photo.status === 'READY'));
      })
      .catch(() => active && setError(translate('errorGeneric')))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [client, propertyId, open, translate]);

  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  const confirm = async () => {
    if (selected.length === 0) return;
    setBusy(true);
    setError(null);
    const problem = await attach(selected);
    setBusy(false);
    if (problem) {
      setError(translate('errorGeneric'));
      return;
    }
    await onAttached();
  };

  return {
    photos, selected, toggle, loading, busy, error, confirm,
    labels: {
      title: translate('reuseTitle'), empty: translate('reuseEmpty'), confirm: translate('reuseConfirm'), close: translate('reuseClose'),
      error: translate('errorGeneric'),
    },
    altFor: (photo: PropertyMedia) => (i18n.language === 'fr' ? photo.altFr || photo.altEn : photo.altEn || photo.altFr) || photo.fileName,
  };
};
