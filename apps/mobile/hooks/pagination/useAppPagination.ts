import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { PaginationModel } from '@/types/pagination/pagination';

export const useAppPagination = (pagination: PaginationModel) => {
  const colors = useThemeColors();
  const { t } = useTranslation('ui');
  const [draft, setDraft] = useState(String(pagination.page));

  useEffect(() => {
    setDraft(String(pagination.page));
  }, [pagination.page]);

  const submit = () => {
    if (pagination.disabled) return;
    const value = Number(draft);
    if (!draft || !Number.isSafeInteger(value)) {
      setDraft(String(pagination.page));
      return;
    }
    const page = Math.max(1, Math.min(pagination.pageCount, value));
    setDraft(String(page));
    if (page !== pagination.page) pagination.onPageChange(page);
  };

  return {
    colors,
    draft,
    changeDraft: (value: string) => setDraft(value.replace(/[^0-9]/g, '')),
    submit,
    jumpLabel: t('jumpToPage'),
    goLabel: t('goToPage'),
    pageCountLabel: t('ofPages').replace('{pages}', String(pagination.pageCount)),
  };
};
