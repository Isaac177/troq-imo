import {
  DEFAULT_LOCALE,
  type AdminCategoryDetail,
  type CategoryDraft,
  type CategoryWriteTranslation,
  type TranslationDraft,
} from '@/types/categories/categories';

export const emptyTranslation = (): TranslationDraft => ({ name: '', shortName: '', description: '', seoTitle: '', seoDescription: '' });

export const slugify = (value: string): string => value
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

export const newDraft = (parentId: string | null, locales: string[]): CategoryDraft => ({
  id: null,
  parentId,
  version: 0,
  slug: '',
  slugTouched: false,
  icon: 'Tag',
  imageUrl: null,
  imageFile: null,
  removeImage: false,
  status: 'ACTIVE',
  translations: Object.fromEntries(locales.map((locale) => [locale, emptyTranslation()])),
});

export const draftFromDetail = (detail: AdminCategoryDetail, locales: string[]): CategoryDraft => {
  const translations: Record<string, TranslationDraft> = Object.fromEntries(locales.map((locale) => [locale, emptyTranslation()]));
  for (const item of detail.translations) {
    translations[item.locale] = {
      name: item.name,
      shortName: item.shortName ?? '',
      description: item.description ?? '',
      seoTitle: item.seoTitle ?? '',
      seoDescription: item.seoDescription ?? '',
    };
  }
  return {
    id: detail.id,
    parentId: detail.parentId ?? null,
    version: detail.version,
    slug: detail.slug,
    slugTouched: true,
    icon: detail.icon,
    imageUrl: detail.imageUrl ?? null,
    imageFile: null,
    removeImage: false,
    status: detail.status === 'HIDDEN' ? 'HIDDEN' : 'ACTIVE',
    translations,
  };
};

const optional = (value: string) => (value.trim() ? value.trim() : null);

export const writeTranslations = (draft: CategoryDraft): CategoryWriteTranslation[] => Object.entries(draft.translations)
  .filter(([, item]) => item.name.trim() !== '')
  .map(([locale, item]) => ({
    locale,
    name: item.name.trim(),
    shortName: optional(item.shortName),
    description: optional(item.description),
    seoTitle: optional(item.seoTitle),
    seoDescription: optional(item.seoDescription),
  }));

export const baseName = (draft: CategoryDraft): string => draft.translations[DEFAULT_LOCALE]?.name.trim() ?? '';
