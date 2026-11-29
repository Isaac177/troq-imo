import { useTranslation } from '@mungini/i18n';

const KNOWN_ERRORS = [
  'FORBIDDEN',
  'PERMISSION_MISSING',
  'OWNER_NOT_FOUND',
  'OWNER_NOT_ACTIVE',
  'OWNER_NOT_MEMBER',
  'TEMPLATE_NOT_FOUND',
  'TEMPLATE_AMOUNT_INVALID',
  'TEMPLATE_STATUS_INVALID',
  'TEMPLATE_VERSION_CONFLICT',
  'UNIT_TYPE_NAME_INVALID',
  'UNIT_TYPE_CAPACITY_INVALID',
  'UNIT_TYPE_MODEL_INVALID',
  'UNIT_TYPE_CATEGORY_UNKNOWN',
  'CATEGORY_NOT_FOUND',
  'CATEGORY_UNKNOWN',
  'CATEGORY_NAME_INVALID',
  'CATEGORY_ICON_INVALID',
  'CATEGORY_CODE_REQUIRED',
  'CATEGORY_CODE_EXHAUSTED',
  'FIELD_REQUIRED',
  'FIELD_TOO_LONG',
  'AMOUNT_INVALID',
  'MEDIA_NOT_FOUND',
  'MEDIA_CLIENT_KEY_INVALID',
  'MEDIA_CONTENT_INVALID',
  'MEDIA_MIME_TYPE_INVALID',
  'MEDIA_ALT_TEXT_TOO_LONG',
  'MEDIA_COVER_CANNOT_BE_CLEARED',
  'MEDIA_COVER_NOT_READY',
  'MEDIA_VERSION_CONFLICT',
];

export const useCatalogError = () => {
  const { t } = useTranslation('adminCatalog');
  const translate = t as unknown as (key: string) => string;
  return (code: string | null) => (code && KNOWN_ERRORS.includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
};
