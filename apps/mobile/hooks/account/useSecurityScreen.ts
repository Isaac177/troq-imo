import { useTranslation } from '@mungini/i18n';
import { useContactForm } from '@/hooks/account/useContactForm';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { usePasswordForm } from '@/hooks/account/usePasswordForm';

export const useSecurityScreen = () => {
  const { t: tCommon } = useTranslation('common');
  const { t: tAuth } = useTranslation('guestAuth');
  const t = useNamespaceCopy('guest');
  const email = useContactForm('email');
  const phone = useContactForm('whatsapp');
  const password = usePasswordForm();

  return {
    email,
    phone,
    password,
    labels: {
      title: t('securityTitle'),
      hint: t('securityHint'),
      emailTitle: t('email'),
      phoneTitle: t('phone'),
      passwordTitle: t('passwordTitle'),
      show: tAuth('actions.showPassword'),
      hide: tAuth('actions.hidePassword'),
      back: tCommon('back'),
    },
  };
};

export type SecurityScreenView = ReturnType<typeof useSecurityScreen>;
