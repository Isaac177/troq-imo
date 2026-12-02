import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDay } from '@mungini/utils';
import { listCities } from '@/services/properties/properties.api';
import { getProduct } from '@/services/product/product.api';
import { discardPropertyDraft, listPropertyDrafts, type DraftSummary } from '@/services/properties/propertyDraft.api';
import { listPostDrafts, runPostAction } from '@/services/posts/posts.api';
import type { Post } from '@/types/posts/posts';
import { postDraftProgress } from '@/hooks/drafts/postDraftProgress';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { announceDraftsChanged, onDraftsChanged } from '@/utils/properties/draftEvents';

const PAGE_SIZE = 10;

export type DraftTab = 'properties' | 'posts';
type DraftTarget = { tab: DraftTab; id: string; version: number };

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
  const postLabels = usePostLabels();
  const [tab, setTab] = useState<DraftTab>('properties');
  const [postItems, setPostItems] = useState<Post[]>([]);
  const [counts, setCounts] = useState({ properties: 0, posts: 0 });
  const [target, setTarget] = useState<DraftTarget | null>(null);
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
    const result = tab === 'posts' ? await listPostDrafts(client, page, PAGE_SIZE) : await listPropertyDrafts(client, page, PAGE_SIZE);
    setLoading(false);
    if (result.error || !result.data) {
      setError(text('loadError'));
      return;
    }
    setError(null);
    if (tab === 'posts') setPostItems(result.data.items as Post[]);
    else setItems(result.data.items as DraftSummary[]);
    setTotal(result.data.total);
    if (result.data.items.length === 0 && page > 1) setPage(page - 1);
  }, [client, page, tab, text]);

  useEffect(() => {
    let active = true;
    void Promise.all([listPropertyDrafts(client, 1, 1), listPostDrafts(client, 1, 1)]).then(([properties, posts]) => {
      if (active) setCounts({ properties: properties.data?.total ?? 0, posts: posts.data?.total ?? 0 });
    }).catch(() => undefined);
    return () => { active = false; };
  }, [client, city, tick]);

  const chooseTab = (value: string) => {
    setTab(value as DraftTab);
    setPage(1);
    setTotal(0);
    setNotice(null);
  };

  useEffect(() => {
    void load();
  }, [load, tick, city]);

  const confirmDiscard = async () => {
    if (!target) return;
    setBusy(true);
    const result = target.tab === 'posts'
      ? await runPostAction(client, postOwner(target.id), target.id, 'remove', target.version)
      : await discardPropertyDraft(client, target.id);
    setBusy(false);
    setTarget(null);
    if (result.error) {
      setError(text('actionError'));
      return;
    }
    setNotice(text('discarded'));
    announceDraftsChanged();
  };

  const postOwner = (id: string) => postItems.find((item) => item.id === id)?.ownerId ?? '';

  const propertyRows = useMemo(() => items.map((item) => {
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
      open: () => navigate(`/properties/new?draft=${encodeURIComponent(item.id)}`),
      discard: () => setTarget({ tab: 'properties', id: item.id, version: 0 }),
    };
  }), [items, french, text, typeNames, timezone, navigate]);

  const postRows = useMemo(() => postItems.map((item) => {
    const progress = postDraftProgress(item);
    return {
      id: item.id,
      title: postLabels.title(item) || text('untitledPost'),
      meta: [postLabels.kind(item.listingType), french ? item.regionNameFr || item.regionNameEn : item.regionNameEn || item.regionNameFr].filter(Boolean).join(' · '),
      progress,
      progressLabel: text('progress', { percent: progress }),
      photosLabel: item.photoCount > 0 ? text('photos', { count: item.photoCount }) : text('noPhotos'),
      updatedLabel: text('updated', { date: formatDay(item.updatedAt, timezone) }),
      coverUrl: item.coverPhotoUrl ?? null,
      open: () => navigate(`/posts/${encodeURIComponent(item.id)}/edit`),
      discard: () => setTarget({ tab: 'posts', id: item.id, version: item.version }),
    };
  }), [postItems, postLabels, text, timezone, navigate]);

  const rows = tab === 'posts' ? postRows : propertyRows;

  return {
    rows, total, page, pageSize: PAGE_SIZE, setPage, loading, error, notice, target, busy,
    tab,
    chooseTab,
    tabs: [
      { value: 'properties', label: text('tabProperties'), count: counts.properties },
      { value: 'posts', label: text('tabPosts'), count: counts.posts },
    ],
    create: () => navigate(tab === 'posts' ? '/posts/new' : '/properties/new'),
    cancelDiscard: () => setTarget(null),
    confirmDiscard,
    labels: {
      title: text('title'), subtitle: text('subtitle'), newProperty: tab === 'posts' ? text('newPost') : text('newProperty'), tabsAria: text('tabsAria'), continue: text('continue'), discard: text('discard'),
      emptyTitle: tab === 'posts' ? text('emptyPostsTitle') : text('emptyTitle'), emptyDescription: tab === 'posts' ? text('emptyPostsDescription') : text('emptyDescription'),
      discardTitle: text('discardTitle'), discardBody: text('discardBody'), discardConfirm: text('discardConfirm'),
    },
  };
};
