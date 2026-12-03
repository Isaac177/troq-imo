import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { getContact, saveContact } from '@/services/host/contact.api';

export const useHostContact = (ownerId: string) => {
  const { client } = useSession();
  const { t: tCommon } = useTranslation('common');
  const t = useNamespaceCopy('ownerSettings');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setLoading(true);
    void getContact(client, ownerId).then((result) => {
      if (!live) return;
      if (result.data) {
        setPhone(result.data.guestContactPhone);
        setEmail(result.data.guestContactEmail);
        setWhatsapp(result.data.whatsappNumber ?? '');
      } else setError(t('contactLoadError'));
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [client, ownerId]);

  const save = async () => {
    setSaving(true);
    setError(null);
    setNotice(null);
    const result = await saveContact(client, ownerId, { guestContactPhone: phone, guestContactEmail: email, whatsappNumber: whatsapp.trim() || null });
    setSaving(false);
    if (!result.data) {
      void haptic.failure();
      setError(t('contactSaveError'));
      return;
    }
    void haptic.confirm();
    setNotice(t('contactSaved'));
  };

  return {
    loading,
    saving,
    error,
    notice,
    phone,
    setPhone,
    email,
    setEmail,
    whatsapp,
    setWhatsapp,
    save: () => void save(),
    labels: {
      title: t('contactTitle'),
      hint: t('contactHint'),
      email: t('contactEmail'),
      phone: t('contactPhone'),
      whatsapp: t('contactWhatsapp'),
      whatsappHint: t('contactWhatsappHint'),
      save: tCommon('save'),
      back: tCommon('back'),
    },
  };
};
