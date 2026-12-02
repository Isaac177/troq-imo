import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { useApplyImage } from '@/hooks/catalogImages/useApplyImage';
import { pickImage, dropImage } from '@/utils/catalogImages/imageDraft';
import { createCategory, getCategory, listLanguages, updateCategory } from '@/services/categories/categories.api';
import { baseName, draftFromDetail, emptyTranslation, newDraft, slugify, writeTranslations } from '@/utils/categories/categoryDraft';
import { CATEGORY_ERROR_CODES, DEFAULT_LOCALE, type AdminCategory, type CategoryDraft, type TranslationDraft } from '@/types/categories/categories';

type Options = { parentId: string; locale: string; onSaved: () => void };

const EMPTY_RULES = {
  listingTypes: null,
  priceModels: null,
  pricePeriods: null,
  expiryDays: null,
  photosMin: null,
  photosMax: null,
  moderationLevel: null,
  contactMode: null,
  sellerTypes: null,
  allowsWanted: null,
  verticalModules: null,
};

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const useCategoryEditor = ({ parentId, locale, onSaved }: Options) => {
  const { t } = useTranslation('adminCategories');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const applyImage = useApplyImage('category');
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<CategoryDraft>(() => newDraft(null, [DEFAULT_LOCALE]));
  const [locales, setLocales] = useState<string[]>([DEFAULT_LOCALE]);
  const [activeLocale, setActiveLocale] = useState(DEFAULT_LOCALE);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const token = useRef(0);

  useEffect(() => {
    let active = true;
    void listLanguages(client).then(({ data }) => {
      const codes = data?.data;
      if (!active || !codes || codes.length === 0) return;
      setLocales([DEFAULT_LOCALE, ...codes.filter((code) => code !== DEFAULT_LOCALE)]);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client]);

  const message = (code: string | null) => (code && (CATEGORY_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));

  const openCreate = (parent?: string) => {
    token.current += 1;
    setError(null);
    setLoading(false);
    setActiveLocale(DEFAULT_LOCALE);
    setDraft(newDraft(parent || parentId || null, locales));
    setOpen(true);
  };

  const openEdit = (row: AdminCategory) => {
    const current = token.current + 1;
    token.current = current;
    setError(null);
    setLoading(true);
    setActiveLocale(DEFAULT_LOCALE);
    setDraft({ ...newDraft(row.parentId ?? null, locales), id: row.id, version: row.version, slug: row.slug, slugTouched: true, icon: row.icon, imageUrl: row.imageUrl ?? null });
    setOpen(true);
    void getCategory(client, row.id, locale).then((result) => {
      if (token.current !== current) return;
      setLoading(false);
      if (!result.data) {
        setError(message(result.error));
        return;
      }
      setDraft(draftFromDetail(result.data, locales));
    }).catch(() => {
      if (token.current !== current) return;
      setLoading(false);
      setError(translate('errors.generic'));
    });
  };

  const close = () => {
    token.current += 1;
    setOpen(false);
    setSaving(false);
    setLoading(false);
    setError(null);
  };

  const patch = (changes: Partial<CategoryDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const patchTranslation = (code: string, changes: Partial<TranslationDraft>) => setDraft((current) => {
    const next = { ...current, translations: { ...current.translations, [code]: { ...(current.translations[code] ?? emptyTranslation()), ...changes } } };
    if (code === DEFAULT_LOCALE && 'name' in changes && !current.id && !current.slugTouched) next.slug = slugify(changes.name ?? '');
    return next;
  });

  const pickFile = (file: File) => patch(pickImage(file));

  const dropFile = () => patch(dropImage(draft));

  const changeSlug = (value: string) => patch({ slug: slugify(value), slugTouched: true });

  const validation = () => {
    if (!baseName(draft)) return translate('errors.nameRequired');
    if (!draft.id && !SLUG_PATTERN.test(draft.slug)) return translate('errors.slugInvalid');
    return null;
  };

  const save = async () => {
    const problem = validation();
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError(null);
    const translations = writeTranslations(draft);
    const result = await (draft.id
      ? updateCategory(client, draft.id, { expectedVersion: draft.version, icon: draft.icon, status: draft.status, translations })
      : createCategory(client, { parentId: draft.parentId, slug: draft.slug, icon: draft.icon, status: draft.status, translations, rules: EMPTY_RULES })
    ).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      setError(message(result?.error ?? null));
      return;
    }
    await applyImage(result.data.id, draft);
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return {
    open,
    isEdit: draft.id !== null,
    draft,
    locales,
    activeLocale,
    setActiveLocale,
    saving,
    loading,
    error,
    openCreate,
    openEdit,
    close,
    save,
    patch,
    patchTranslation,
    changeSlug,
    pickFile,
    dropFile,
  };
};

export type CategoryEditor = ReturnType<typeof useCategoryEditor>;
