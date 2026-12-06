import { useEffect, useState } from 'react';
import Constants from 'expo-constants';
import { useTranslation } from '@mungini/i18n';
import { fetchAppRelease, type AppReleaseInfo } from '@/services/app/appRelease.api';
import { compareVersions } from '@/utils/app/version';

export type UpdateStatus = 'checking' | 'unknown' | 'current' | 'optional' | 'required';

const statusOf = (current: string, release: AppReleaseInfo | null | undefined): UpdateStatus => {
  if (release === undefined) return 'checking';
  if (!release) return 'unknown';
  if (compareVersions(current, release.minimum) < 0) return 'required';
  return compareVersions(current, release.latest) < 0 ? 'optional' : 'current';
};

export const useAppRelease = () => {
  const { i18n } = useTranslation('mobile');
  const [release, setRelease] = useState<AppReleaseInfo | null | undefined>(undefined);
  const current = Constants.expoConfig?.version ?? '0';

  useEffect(() => {
    let active = true;
    void fetchAppRelease().then((value) => {
      if (active) setRelease(value);
    });
    return () => {
      active = false;
    };
  }, []);

  const notes = release ? (i18n.language.startsWith('fr') ? release.notes.fr : release.notes.en) : '';

  return {
    current,
    latest: release?.latest ?? '',
    storeUrl: release?.storeUrl ?? '',
    notes,
    status: statusOf(current, release),
  };
};

export type AppReleaseView = ReturnType<typeof useAppRelease>;
