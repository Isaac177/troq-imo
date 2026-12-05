import { useState } from 'react';
import { useSession } from '@mungini/session';
import { updateTextPage } from '@/services/textPages/textPages.api';
import type { TextPageDraft, TextPageField, TextPageView } from '@/types/textPages/textPages';
import type { TextPageTranslate } from '@/hooks/textPages/useTextPageCopy';

const EMPTY_DRAFT: TextPageDraft = { titleEn: '', titleFr: '', bodyEn: '', bodyFr: '' };

export const useTextPageEditor = (translate: TextPageTranslate, message: (code: string | null) => string, onSaved: () => void) => {
  const { client } = useSession();
  const [slug, setSlug] = useState<string | null>(null);
  const [values, setValues] = useState<TextPageDraft>(EMPTY_DRAFT);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const valid = Object.values(values).every((value) => value.trim().length > 0);

  const setField = (field: TextPageField) => (value: string) => setValues((current) => ({ ...current, [field]: value }));
  const openEditor = (row: TextPageView) => {
    setValues({ titleEn: row.titleEn, titleFr: row.titleFr, bodyEn: row.bodyEn, bodyFr: row.bodyFr });
    setError(null);
    setSlug(row.slug);
  };
  const closeEditor = () => {
    if (!busy) setSlug(null);
  };

  const submit = async () => {
    if (!slug || !valid) return;
    setBusy(true);
    setError(null);
    const result = await updateTextPage(client, slug, {
      titleEn: values.titleEn.trim(),
      titleFr: values.titleFr.trim(),
      bodyEn: values.bodyEn.trim(),
      bodyFr: values.bodyFr.trim(),
    });
    setBusy(false);
    if (result.error || !result.data) {
      setError(message(result.error));
      return;
    }
    setSlug(null);
    setNotice(translate('saved'));
    onSaved();
  };

  return {
    open: slug !== null,
    title: slug ? translate(`pages.${slug}`) : '',
    values,
    setField,
    valid,
    busy,
    error,
    notice,
    openEditor,
    closeEditor,
    submit,
    labels: {
      description: translate('editBody'),
      titleEn: translate('fieldTitleEn'),
      titleFr: translate('fieldTitleFr'),
      bodyEn: translate('fieldBodyEn'),
      bodyFr: translate('fieldBodyFr'),
      bodyHint: translate('bodyHint'),
      save: translate('save'),
      cancel: translate('cancel'),
    },
  };
};

export type TextPageEditor = ReturnType<typeof useTextPageEditor>;
