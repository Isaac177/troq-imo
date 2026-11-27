import type { AgreementTranslate } from '@/hooks/agreements/useAgreementCopy';

const KNOWN_ERRORS = [
  'AGREEMENT_STATE_INVALID',
  'MALFORMED_REQUEST',
  'NOT_FOUND',
  'PERMISSION_MISSING',
  'FORBIDDEN',
  'PAGE_INVALID',
  'PAGE_SIZE_INVALID',
];

export const agreementMessage = (translate: AgreementTranslate, code: string | null): string =>
  code && KNOWN_ERRORS.includes(code) ? translate(`errors.${code}`) : translate('errors.generic');
