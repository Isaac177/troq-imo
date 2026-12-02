import { useCallback, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { getCategory } from '@/services/categories/categories.api';
import type { AdminCategoryDetail } from '@/types/categories/categories';

export type CategoryTab = 'rules' | 'attributes';

const isForbidden = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useCategoryDetail = () => {
  const { t, i18n } = useTranslation('adminCategoryRules');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { categoryId = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { client, city } = useSession();
  const [detail, setDetail] = useState<AdminCategoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const locale = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const tab: CategoryTab = searchParams.get('tab') === 'attributes' ? 'attributes' : 'rules';

  const load = useCallback(async () => {
    const result = await getCategory(client, categoryId, locale).catch(() => null);
    setLoading(false);
    if (!result?.data) {
      setErrorCode(result?.error ?? 'INTERNAL_ERROR');
      return;
    }
    setErrorCode(null);
    setDetail(result.data);
  }, [client, categoryId, locale]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load, city]);

  const changeTab = (value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', value === 'attributes' ? 'attributes' : 'rules');
    setSearchParams(next, { replace: true });
  };

  return {
    categoryId,
    detail,
    loading,
    forbidden: isForbidden(errorCode),
    failed: errorCode !== null && !isForbidden(errorCode),
    reload: load,
    tab,
    changeTab,
    tabItems: [
      { value: 'rules', label: translate('tabs.rules') },
      { value: 'attributes', label: translate('tabs.attributes') },
    ],
    labels: {
      back: translate('back'),
      tabs: translate('tabsLabel'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      failed: translate('failed'),
      failedHint: translate('failedHint'),
    },
  };
};

export type CategoryDetailPage = ReturnType<typeof useCategoryDetail>;
