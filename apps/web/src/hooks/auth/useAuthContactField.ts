import { useAuthCopy } from '@/hooks/auth/useAuthCopy';
import { useAuthFlowContext } from '@/hooks/auth/useAuthFlowContext';

export const useAuthContactField = () => {
  const { draft } = useAuthFlowContext();
  const t = useAuthCopy();

  return {
    channel: draft.channel,
    email: draft.email,
    phone: draft.phone,
    setEmail: draft.setEmail,
    setPhone: draft.setPhone,
    label: draft.channel === 'email' ? t('fields.email') : t('fields.phone'),
  };
};
