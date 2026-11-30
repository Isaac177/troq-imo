import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatNumber } from '@mungini/utils';
import { getQuota } from '@/services/plans/plans.api';
import type { QuotaSummary } from '@/types/plans/plans';

export const usePostQuota = (ownerId: string) => {
  const { client } = useSession();
  const { t, i18n } = useTranslation('ownerPostEditor');
  const translate = t as unknown as (key: string) => string;
  const [quota, setQuota] = useState<QuotaSummary | null>(null);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    void getQuota(client, ownerId).then((result) => {
      if (active) setQuota(result.data);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, ownerId]);

  if (!quota) return null;
  return translate('quotaLine')
    .replace('{{used}}', formatNumber(quota.used, i18n.language, 0))
    .replace('{{limit}}', formatNumber(quota.limit, i18n.language, 0));
};
