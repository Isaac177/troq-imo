import { Linking } from 'react-native';
import { siteUrl } from '@/env';
import { useAuthCopy } from '@/hooks/auth/useAuthCopy';

export const useAuthLegal = () => {
  const t = useAuthCopy();
  return {
    prefix: t('legal.prefix'),
    terms: t('legal.terms'),
    and: t('legal.and'),
    privacy: t('legal.privacy'),
    openTerms: () => void Linking.openURL(`${siteUrl}/terms`),
    openPrivacy: () => void Linking.openURL(`${siteUrl}/privacy`),
  };
};
