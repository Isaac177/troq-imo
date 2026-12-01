import { useState } from 'react';
import { useAuthCopy } from '@/hooks/auth/useAuthCopy';

export const usePasswordField = () => {
  const t = useAuthCopy();
  const [visible, setVisible] = useState(false);

  return {
    visible,
    toggle: () => setVisible((current) => !current),
    type: visible ? ('text' as const) : ('password' as const),
    label: visible ? t('actions.hidePassword') : t('actions.showPassword'),
  };
};
