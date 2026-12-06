import { useMemo } from 'react';
import { useTranslation } from '@mungini/i18n';
import { formatCountdown, usePasswordReset, useSession } from '@mungini/session';
import { requestBotProof } from '@/services/auth/botChallenge.api';
import { useAuthCopy } from '@/hooks/auth/useAuthCopy';

export const useAuthForgot = (onClose: () => void) => {
  const { client } = useSession();
  const { t: translate, i18n } = useTranslation('passwordReset');
  const t = translate as unknown as (key: string, options?: Record<string, string | number>) => string;
  const auth = useAuthCopy();
  const botProof = useMemo(() => () => requestBotProof(client), [client]);
  const flow = usePasswordReset(client, { language: i18n.language, botProof });
  const email = flow.channel === 'email';

  return {
    flow,
    t,
    onClose,
    error: flow.errorKey ? t(`errors.${flow.errorKey}`) : null,
    contactLabel: email ? auth('fields.email') : auth('fields.phone'),
    contactHint: email ? t('contact.emailHint') : t('contact.phoneHint'),
    codeHint: t(email ? 'code.hintEmail' : 'code.hintWhatsapp', { contact: flow.contact }),
    countdown: flow.expired ? t('code.expired') : t('code.expiresIn', { time: formatCountdown(flow.secondsLeft) }),
    resendLabel: flow.resendIn > 0 ? t('code.resendIn', { seconds: flow.resendIn }) : t('code.resend'),
    show: auth('actions.showPassword'),
    hide: auth('actions.hidePassword'),
    channels: [
      { value: 'email' as const, label: t('channel.email') },
      { value: 'whatsapp' as const, label: t('channel.whatsapp') },
    ],
  };
};

export type AuthForgot = ReturnType<typeof useAuthForgot>;
