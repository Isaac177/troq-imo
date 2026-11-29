import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { getProperty } from '@/services/properties/propertyDetail.api';
import { propertyLifecycle } from '@/services/properties/properties.api';
import type { PropertyView } from '@/services/properties/properties.api';
import { useProduct } from '@/hooks/layout/useProduct';

export const usePropertyWorkspace = () => {
  const { propertyId = '' } = useParams();
  const { t, i18n } = useTranslation('owner');
  const { t: common } = useTranslation('common');
  const { t: posts } = useTranslation('ownerPosts');
  const { t: assistant } = useTranslation('ownerAssistant');
  const translate = t as unknown as (key: string) => string;
  const { client, city } = useSession();
  const { stays } = useProduct();
  const [item, setItem] = useState<PropertyView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [action, setAction] = useState<'PUBLISH' | 'PAUSE' | 'ARCHIVE' | null>(null);
  const [busy, setBusy] = useState(false);
  const [blockers, setBlockers] = useState<string[]>([]);

  const refresh = useCallback(async () => {
    if (!propertyId) return;
    const result = await getProperty(client, propertyId);
    if (result.error || !result.data) {
      setError(translate('error'));
      setItem(null);
      return;
    }
    setItem(result.data);
    setError('');
  }, [client, propertyId, translate]);

  useEffect(() => {
    let active = true;
    setItem(null);
    setLoading(true);
    setError('');
    void getProperty(client, propertyId).then((result) => {
      if (!active) return;
      setItem(result.data);
      setError(result.error || !result.data ? translate('error') : '');
    }).catch(() => {
      if (active) setError(translate('error'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [client, propertyId, city, translate]);

  const openLifecycle = (next: 'PUBLISH' | 'PAUSE' | 'ARCHIVE') => {
    setAction(next);
    setError('');
    setBlockers([]);
  };

  const submitLifecycle = async () => {
    if (!item || !action) return;
    setBusy(true);
    try {
      const result = await propertyLifecycle(client, item.id, action, item.version);
      if (result.error || !result.data) {
        setError(result.error === 'AGREEMENT_REQUIRED' ? translate('agreementRequired') : translate('error'));
        setBlockers(result.blockers);
      } else {
        setItem(result.data);
      }
    } catch {
      setError(translate('error'));
    } finally {
      setBusy(false);
      setAction(null);
    }
  };

  const name = item ? (i18n.language.startsWith('fr') ? item.nameFr || item.nameEn : item.nameEn || item.nameFr) : '';
  const title = action === 'PUBLISH' ? translate('confirmPublishTitle') : action === 'PAUSE' ? translate('confirmPauseTitle') : translate('confirmArchiveTitle');
  const body = action === 'PUBLISH' ? translate('confirmPublishBody') : action === 'PAUSE' ? translate('confirmPauseBody') : translate('confirmArchiveBody');
  const confirm = action === 'PUBLISH' ? translate('publish') : action === 'PAUSE' ? translate('pause') : translate('archive');

  return {
    propertyId, propertyHref: `/properties/${encodeURIComponent(propertyId)}`, mediaHref: `/properties/${encodeURIComponent(propertyId)}/media`, assistantHref: `/assistant?property=${encodeURIComponent(propertyId)}`, activityHref: `/properties/${encodeURIComponent(propertyId)}/activity`, editHref: `/properties/${encodeURIComponent(propertyId)}/edit`, item, name, loading, error, refresh, stays, action, setAction, busy, openLifecycle, submitLifecycle, title, body, confirm,
    canPublish: item?.status === 'APPROVED' || item?.status === 'PAUSED',
    canPause: item?.status === 'PUBLISHED',
    canArchive: Boolean(item && item.status !== 'ARCHIVED'),
    status: item ? translate(`propertyStatuses.${item.status}`) : '',
    blockerLabels: blockers.map((code) => {
      const key = `blockerLabels.${code}`;
      const label = translate(key);
      return label === key ? code : label;
    }),
    labels: {
      properties: translate('propertiesTitle'), details: translate('propertyDetails'), status: translate('propertyStatus'),
      city: translate('propertyCity'), address: translate('propertyAddress'), photos: translate('propertyMedia'),
      unitTypes: translate('unitTypes'), units: translate('units'), publishedRevision: translate('publishedRevision'),
      openReservations: translate('openReservations'), pendingRequests: translate('pendingRequestCount'),
      guestContact: translate('guestContact'), blockers: translate('blockers'), publish: translate('publish'),
      pause: translate('pause'), archive: translate('archive'), close: translate('close'),
      edit: posts('editProperty'), askAi: assistant('askAi'), activity: posts('activity'), retry: common('retry'), back: common('back'), loading: common('loading'),
    },
  };
};
