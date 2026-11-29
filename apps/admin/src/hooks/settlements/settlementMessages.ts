import type { SettlementTranslate } from '@/hooks/settlements/useSettlementCopy';

const KNOWN_ERRORS = [
  'SETTLEMENT_EMPTY',
  'SETTLEMENT_STATE_INVALID',
  'SETTLEMENT_NOT_FOUND',
  'OWNER_NOT_FOUND',
  'OWNER_REQUIRED',
  'PAYMENT_REF_REQUIRED',
  'PAYMENT_REF_TOO_LONG',
  'MALFORMED_REQUEST',
  'PERMISSION_MISSING',
  'FORBIDDEN',
];

export const settlementMessage = (translate: SettlementTranslate, code: string | null): string =>
  code !== null && KNOWN_ERRORS.includes(code) ? translate(`errors.${code}`) : translate('errors.generic');

export const settlementDenied = (code: string | null): boolean => code === 'PERMISSION_MISSING' || code === 'FORBIDDEN';
