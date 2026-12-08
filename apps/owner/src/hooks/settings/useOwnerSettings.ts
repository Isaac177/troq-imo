import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { listCities, updateProfile } from '@/services/settings/settings.api';

export const useOwnerSettings = () => {
  const { t } = useTranslation('ownerSettings');
  const translate = t as unknown as (key: string) => string;
  const { session, client, city, reload } = useSession();
  const [notice, setNotice] = useState<string | null>(null);
  const [cityName, setCityName] = useState(city);
  const [editOpen, setEditOpen] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [whatsappNotifications, setWhatsappNotifications] = useState(true);
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setCityName(match.name);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  const openAccount = () => {
    setFirstName(user?.firstName ?? '');
    setLastName(user?.lastName ?? '');
    setPreferredLanguage(user?.preferredLanguage ?? 'en');
    setWhatsappNotifications(user?.whatsappNotifications ?? true);
    setAccountError(null);
    setEditOpen(true);
  };

  const saveAccount = async () => {
    setAccountBusy(true);
    setAccountError(null);
    const result = await updateProfile(client, { firstName, lastName, preferredLanguage, whatsappNotifications });
    setAccountBusy(false);
    if (result.error) {
      setAccountError(translate('error'));
      return;
    }
    await reload();
    setEditOpen(false);
    setNotice(translate('accountSaved'));
  };

  const user = session?.user;
  return {
    notice,
    account: {
      name: [user?.firstName, user?.lastName].filter(Boolean).join(' ') || '—',
      email: user?.email || '—',
      phone: user?.phone || '—',
      city: cityName,
    },
    editOpen, setEditOpen, openAccount, firstName, setFirstName, lastName, setLastName, preferredLanguage, setPreferredLanguage, whatsappNotifications, setWhatsappNotifications, accountBusy, accountError, saveAccount,
    languageOptions: [
      { value: 'en', label: translate('languages.en') },
      { value: 'fr', label: translate('languages.fr') },
    ],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      account: translate('account'),
      editAccount: translate('editAccount'),
      firstName: translate('firstName'),
      lastName: translate('lastName'),
      preferredLanguage: translate('preferredLanguage'),
      accountSaved: translate('accountSaved'),
      save: translate('save'),
      close: translate('close'),
      name: translate('name'),
      email: translate('email'),
      phone: translate('phone'),
      city: translate('city'),
      notifications: translate('notifications'),
      notificationsHint: translate('notificationsHint'),
      whatsappNotifications: translate('whatsappNotifications'),
      whatsappHint: translate('whatsappHint'),
    },
  };
};
