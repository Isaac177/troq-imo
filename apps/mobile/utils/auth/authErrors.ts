import type { AuthChannel } from '@/types/auth/auth';

export const authErrorKey = (code: string, channel: AuthChannel): string => {
  switch (code) {
    case 'INVALID_CREDENTIALS':
      return 'invalidCredentials';
    case 'ACCOUNT_BLOCKED':
      return 'accountBlocked';
    case 'REGISTRATION_CONTACT_EXISTS':
      return 'contactExists';
    case 'REGISTRATION_OTP_INVALID':
      return 'otpInvalid';
    case 'REGISTRATION_OTP_RATE_LIMITED':
      return 'otpRateLimited';
    case 'REGISTRATION_OTP_CHANNEL_UNAVAILABLE':
      return channel === 'email' ? 'otpChannelUnavailableEmail' : 'otpChannelUnavailableWhatsapp';
    case 'REGISTRATION_CONTACT_INVALID':
      return channel === 'email' ? 'contactInvalidEmail' : 'contactInvalidPhone';
    case 'AUTH_RATE_LIMITED':
      return 'rateLimited';
    case 'AUTH_BOT_CHECK_FAILED':
      return 'botBlocked';
    case 'NETWORK_ERROR':
      return 'network';
    default:
      return 'generic';
  }
};
