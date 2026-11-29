import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { listCities } from '@/services/properties/properties.api';
import { listPropertyActivity, type PropertyActivity } from '@/services/properties/propertyDetail.api';

const PAGE_SIZE = 10;

export const usePropertyActivity = () => {
  const { propertyId = '' } = useParams();
  const { t } = useTranslation('ownerPosts');
  const translate = t as unknown as (key: string) => string;
  const { client, city } = useSession();
  const [items, setItems] = useState<PropertyActivity[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => {
    setPage(1);
  }, [propertyId]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void listPropertyActivity(client, propertyId, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setError(result.error || !result.data ? translate('error') : '');
      if (result.data) {
        setItems(result.data.items);
        setTotal(result.data.total);
      }
    }).catch(() => {
      if (active) setError(translate('error'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [client, propertyId, page, city]);

  const actionLabel = (action: string) => {
    const key = `activityActions.${action}`;
    const label = translate(key);
    return label === key ? action : label;
  };

  return {
    items, total, page, setPage, pageSize: PAGE_SIZE, loading, error,
    propertyHref: `/properties/${encodeURIComponent(propertyId)}`,
    actionLabel,
    actor: (item: PropertyActivity) => (item.byYou ? translate('activityByYou') : translate('activityByTeam')),
    time: (value: string) => formatDateTime(value, timezone),
    labels: { title: translate('activityTitle'), empty: translate('activityEmpty'), back: translate('backToProperty'), reason: translate('activityReason') },
  };
};
