import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDay } from '@mungini/utils';
import { listCities } from '@/services/properties/properties.api';
import { getProduct } from '@/services/product/product.api';
import { discardPropertyDraft, listPropertyDrafts, type DraftSummary } from '@/services/properties/propertyDraft.api';
import { announceDraftsChanged, onDraftsChanged } from '@/utils/properties/draftEvents';

const PAGE_SIZE = 10;

export const useDrafts = () => {
  const { t, i18n } = useTranslation('ownerDrafts');
  const text = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client, city } = useSession();
  const navigate = useNavigate();
  const french = i18n.language.startsWith('fr');
  const [items, setItems] = useState<DraftSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [typeNames, setTypeNames] = useState<Record<string, string>>({});
  const [target, setTarget] = useState<DraftSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => onDraftsChanged(() => setTick((value) => value + 1)), []);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    void getProduct(client).then((product) => {
      if (!active || !product) return;
      setTypeNames(Object.fromEntries(product.propertyTypes.map((type) => [type.code, french ? type.nameFr : type.nameEn])));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city, french]);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await listPropertyDrafts(client, page, PAGE_SIZE);
    setLoading(false);
    if (result.error || !result.data) {
      setError(text('loadError'));
      return;
    }
    setError(null);
    setItems(result.data.items);
    setTotal(result.data.total);
    if (result.data.items.length === 0 && page > 1) setPage(page - 1);
  }, [client, page, text]);

  useEffect(() => {
    void load();
  }, [load, tick, city]);

  const confirmDiscard = async () => {
    if (!target) return;
    setBusy(true);
    const result = await discardPropertyDraft(client, target.id);
    setBusy(false);
    setTarget(null);
    if (result.error) {
      setError(text('actionError'));
      return;
    }
    setNotice(text('discarded'));
    announceDraftsChanged();
  };

  const rows = useMemo(() => items.map((item) => {
    const title = (french ? item.nameFr || item.nameEn : item.nameEn || item.nameFr) || text('untitled');
    const type = item.propertyType ? typeNames[item.propertyType] ?? '' : '';
    return {
      id: item.id,
      title,
      meta: [item.ownerName, type, item.neighborhood].filter(Boolean).join(' · '),
      progress: item.progress,
      progressLabel: text('progress', { percent: item.progress }),
      photosLabel: item.photoCount > 0 ? text('photos', { count: item.photoCount }) : text('noPhotos'),
      updatedLabel: text('updated', { date: formatDay(item.updatedAt, timezone) }),
      coverUrl: item.coverUrl ?? null,
      source: item,
    };
  }), [items, french, text, typeNames, timezone]);

  return {
    rows, total, page, pageSize: PAGE_SIZE, setPage, loading, error, notice, target, busy,
    open: (item: DraftSummary) => navigate(`/properties/new?draft=${encodeURIComponent(item.id)}`),
    create: () => navigate('/properties/new'),
    askDiscard: setTarget,
    cancelDiscard: () => setTarget(null),
    confirmDiscard,
    labels: {
      title: text('title'), subtitle: text('subtitle'), newProperty: text('newProperty'), continue: text('continue'), discard: text('discard'),
      emptyTitle: text('emptyTitle'), emptyDescription: text('emptyDescription'),
      discardTitle: text('discardTitle'), discardBody: text('discardBody'), discardConfirm: text('discardConfirm'),
    },
  };
};
