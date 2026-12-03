import { useEffect, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useCities } from '@/hooks/cities/useCities';
import { getLanguages, updateProfile } from '@/services/account/account.api';
import { removeStoredPushToken } from '@/services/notifications/pushToken.api';
import type { AccountFact, AccountLanguageOption } from '@/types/account/account';

const nameLimit = 80;

export const useAccountScreen = () => {
  const { client, session, reload, logout } = useSession();
  const { t, i18n } = useTranslation('mobile');
  const { cities } = useCities(client);
  const user = session?.user;
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [language, setLanguage] = useState('');
  const [languages, setLanguages] = useState<string[]>([]);
  const [languagesError, setLanguagesError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setFirstName(user?.firstName ?? '');
    setLastName(user?.lastName ?? '');
    setLanguage(user?.preferredLanguage ?? '');
  }, [user?.id, user?.firstName, user?.lastName, user?.preferredLanguage]);

  useEffect(() => {
    let active = true;
    void getLanguages(client)
      .then((items) => {
        if (active) setLanguages(items);
      })
      .catch(() => {
        if (active) setLanguagesError(true);
      });
    return () => {
      active = false;
    };
  }, [client]);

  const sessionName = [user?.firstName, user?.lastName].filter((part) => Boolean(part)).join(' ');
  const cityName = cities.find((item) => item.code === user?.city)?.name ?? user?.city ?? '';

  const facts: AccountFact[] = [
    { key: 'name', label: t('account.name'), value: sessionName || t('account.notSet'), missing: !sessionName, last: false },
    { key: 'email', label: t('account.email'), value: user?.email || t('account.notSet'), missing: !user?.email, last: false },
    { key: 'phone', label: t('account.phone'), value: user?.phone || t('account.notSet'), missing: !user?.phone, last: false },
    { key: 'city', label: t('account.homeCity'), value: cityName || t('account.notSet'), missing: !cityName, last: true },
  ];

  const languageLabel = (code: string) => {
    if (code === 'en') return t('account.languageEnglish');
    if (code === 'fr') return t('account.languageFrench');
    return code.toUpperCase();
  };

  const languageOptions: AccountLanguageOption[] = languages.map((code) => ({
    value: code,
    label: languageLabel(code),
  }));

  const save = async () => {
    setError(null);
    setSaved(false);
    const first = firstName.trim();
    const last = lastName.trim();
    if ((!first && user?.firstName) || (!last && user?.lastName)) {
      setError(t('account.nameRequired'));
      return;
    }
    if ([...first].length > nameLimit || [...last].length > nameLimit) {
      setError(t('account.nameTooLong'));
      return;
    }
    setBusy(true);
    try {
      const preferredLanguage = languages.includes(language) ? language : undefined;
      await updateProfile(client, {
        firstName: first || undefined,
        lastName: last || undefined,
        preferredLanguage,
      });
      await reload();
      if (preferredLanguage) await i18n.changeLanguage(preferredLanguage);
      setSaved(true);
    } catch {
      setError(t('account.saveError'));
    } finally {
      setBusy(false);
    }
  };

  return {
    user,
    facts,
    firstName,
    lastName,
    language,
    languageOptions,
    languagesError,
    busy,
    error,
    saved,
    savedLabel: t('account.saved'),
    changeFirstName: (value: string) => {
      setFirstName(value);
      setSaved(false);
    },
    changeLastName: (value: string) => {
      setLastName(value);
      setSaved(false);
    },
    changeLanguage: (value: string) => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setLanguage(value);
      setSaved(false);
    },
    save: () => {
      void save();
    },
    signOut: () => {
      void removeStoredPushToken(client).finally(() => logout());
    },
    labels: {
      title: t('account.title'),
      personalInfo: t('account.personalInfo'),
      firstName: t('account.firstName'),
      lastName: t('account.lastName'),
      language: t('account.language'),
      save: t('account.save'),
      saving: t('account.saving'),
      languagesError: t('account.languagesError'),
      signOut: t('account.signOut'),
      signedOut: t('account.signedOut'),
    },
  };
};
