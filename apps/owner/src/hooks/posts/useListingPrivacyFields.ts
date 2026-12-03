import { useTranslation } from '@mungini/i18n';

type Translate = (key: string) => string;

export const useListingPrivacyFields = () => {
  const { t } = useTranslation('listingForm');
  const translate = t as unknown as Translate;
  return {
    title: translate('privacy.title'),
    hideAddress: translate('privacy.hideAddress'),
    hideAddressHint: translate('privacy.hideAddressHint'),
    hidePhone: translate('privacy.hidePhone'),
    hidePhoneHint: translate('privacy.hidePhoneHint'),
  };
};
