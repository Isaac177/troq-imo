import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { getOwnerContact, updateOwnerContact } from '@/services/settings/contact.api';

export const useOwnerContact = () => {
  const { t } = useTranslation('ownerSettings');
  const translate = t as unknown as (key: string) => string;
  const { client, session, can } = useSession();
  const owners = (session?.owners ?? []).filter((owner) => can('properties.read', owner.ownerId) || can('properties.write', owner.ownerId));
  const [ownerId, setOwnerId] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [loadedOwnerId, setLoadedOwnerId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [session, can, ownerId]);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    setLoading(true);
    setLoadedOwnerId('');
    setError('');
    setNotice('');
    void getOwnerContact(client, ownerId).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(translate('contactLoadError'));
        return;
      }
      setPhone(result.data.guestContactPhone);
      setEmail(result.data.guestContactEmail);
      setWhatsapp(result.data.whatsappNumber ?? '');
      setLoadedOwnerId(ownerId);
    }).catch(() => {
      if (active) { setLoading(false); setError(translate('contactLoadError')); }
    });
    return () => { active = false; };
  }, [client, ownerId, translate]);

  const save = async () => {
    if (!ownerId || loadedOwnerId !== ownerId || saving || !can('properties.write', ownerId)) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const result = await updateOwnerContact(client, ownerId, { guestContactPhone: phone, guestContactEmail: email, whatsappNumber: whatsapp.trim() || null });
      if (result.error || !result.data) { setError(translate('contactSaveError')); return; }
      setPhone(result.data.guestContactPhone);
      setEmail(result.data.guestContactEmail);
      setWhatsapp(result.data.whatsappNumber ?? '');
      setNotice(translate('contactSaved'));
    } catch {
      setError(translate('contactSaveError'));
    } finally {
      setSaving(false);
    }
  };

  return {
    available: owners.length > 0,
    owners: owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName })),
    ownerId, setOwnerId, phone, setPhone, email, setEmail, whatsapp, setWhatsapp, loading, saving, error, notice, save,
    disabled: loading || saving || loadedOwnerId !== ownerId || !can('properties.write', ownerId),
    labels: {
      title: translate('contactTitle'), hint: translate('contactHint'), owner: translate('contactOwner'),
      email: translate('contactEmail'), phone: translate('contactPhone'), whatsapp: translate('contactWhatsapp'), whatsappHint: translate('contactWhatsappHint'), save: translate('save'), loading: translate('loading'),
    },
  };
};
