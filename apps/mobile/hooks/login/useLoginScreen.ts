import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useCities } from '@/hooks/cities/useCities';

export const useLoginScreen = () => {
  const { client, login, busy, error, city, setCity } = useSession();
  const { t: tAuth } = useTranslation('auth');
  const { t: tCommon } = useTranslation('common');
  const { t: tMobile } = useTranslation('mobile');
  const { cities, loading: citiesLoading, failed: citiesFailed, reload: reloadCities } = useCities(client);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const canSubmit = identifier.trim().length > 0 && password.length > 0 && !busy;

  const submit = () => {
    if (!canSubmit) return;
    void login(identifier.trim(), password);
  };

  const selectCity = (value: string) => {
    void setCity(value);
  };

  const errorText =
    error === 'INVALID_CREDENTIALS'
      ? tAuth('invalidCredentials')
      : error === 'ACCOUNT_BLOCKED'
        ? tAuth('accountBlocked')
        : error
          ? tAuth('errorGeneric')
          : null;

  return {
    identifier,
    password,
    setIdentifier,
    setPassword,
    submit,
    canSubmit,
    busy,
    errorText,
    city,
    cityOptions: cities.map((item) => ({ value: item.code, label: item.name })),
    selectCity,
    citiesLoading,
    citiesFailed,
    retryCities: reloadCities,
    labels: {
      title: tAuth('signIn'),
      subtitle: tAuth('signInSubtitle'),
      identifier: tAuth('identifier'),
      identifierPlaceholder: tAuth('identifierPlaceholder'),
      password: tAuth('password'),
      passwordPlaceholder: tAuth('passwordPlaceholder'),
      city: tAuth('city'),
      submit: tAuth('submit'),
      signingIn: tAuth('signingIn'),
      retry: tCommon('retry'),
      citiesError: tMobile('citiesError'),
    },
  };
};
