import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { usePostActions } from '@/hooks/host/usePostActions';
import { getPost, listPhotos } from '@/services/host/posts.api';
import type { HostPhoto, HostPost } from '@/types/host/posts';
import { canEdit } from '@/utils/host/postActions';

const timeZone = 'Africa/Lubumbashi';

type Props = { ownerId: string; listingId: string; onEdit: (id: string) => void; onViewPublic: (id: string) => void };

export const useHostPostDetail = ({ ownerId, listingId, onEdit, onViewPublic }: Props) => {
  const { client } = useSession();
  const { t } = useTranslation('mobileHost');
  const { t: tCommon } = useTranslation('common');
  const labels = useHostLabels();
  const [post, setPost] = useState<HostPost | null>(null);
  const [photos, setPhotos] = useState<HostPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState<'details' | 'stats'>('details');
  const actions = usePostActions({ ownerId, onDone: () => setReloadKey((value) => value + 1) });

  const load = useCallback(async () => {
    const [detail, media] = await Promise.all([getPost(client, ownerId, listingId), listPhotos(client, ownerId, listingId)]);
    if (detail.data) {
      setPost(detail.data);
      setFailed(false);
    } else setFailed(true);
    setPhotos([...(media.data ?? [])].sort((left, right) => left.position - right.position));
    setLoading(false);
  }, [client, ownerId, listingId]);

  useEffect(() => {
    void load();
  }, [load, reloadKey]);

  const stamp = (value: string | null | undefined) => (value ? formatDateTime(value, timeZone) : '');
  const facts = post
    ? [
        { key: 'reference', label: t('detail.reference'), value: post.recordNumber },
        { key: 'category', label: t('detail.category'), value: post.categoryPath ?? '' },
        { key: 'kind', label: labels.translate('kind'), value: labels.kind(post.listingType) },
        { key: 'price', label: t('detail.price'), value: labels.price(post.price) },
        { key: 'region', label: t('detail.region'), value: post.regionNameEn ? (labels.language.startsWith('fr') ? (post.regionNameFr ?? post.regionNameEn) : post.regionNameEn) : '' },
        { key: 'published', label: t('detail.published'), value: stamp(post.publishedAt) },
        { key: 'expires', label: t('detail.expires'), value: stamp(post.expiresAt) },
        { key: 'created', label: t('detail.created'), value: stamp(post.createdAt) },
        { key: 'updated', label: t('detail.updated'), value: stamp(post.updatedAt) },
      ].filter((fact) => fact.value !== '')
    : [];

  return {
    tab,
    setTab,
    tabItems: [
      { value: 'details', label: t('detail.tabDetails') },
      { value: 'stats', label: t('detail.tabStats') },
    ],
    refresh: load,
    state: loading ? ('loading' as const) : failed || !post ? ('error' as const) : ('ready' as const),
    post,
    photos: photos.map((photo) => ({ id: photo.id, uri: photo.cardUrl ?? photo.url ?? null, name: photo.fileName })),
    facts,
    title: post ? labels.title(post) : '',
    status: post ? labels.status(post.status) : '',
    reason: post?.moderationReasonCode ? labels.reason(post.moderationReasonCode) : '',
    guidance: post?.moderationGuidance ?? '',
    hasPendingRevision: Boolean(post?.pendingRevisionId),
    actions,
    canEdit: post ? canEdit(post.status) : false,
    reload: () => setReloadKey((value) => value + 1),
    edit: () => onEdit(listingId),
    viewPublic: () => onViewPublic(listingId),
    labels: {
      back: tCommon('back'),
      close: tCommon('close'),
      retry: tCommon('retry'),
      title: t('detail.title'),
      tabs: t('detail.tabs'),
      reason: t('detail.reason'),
      photos: t('detail.photos'),
      view: t('detail.view'),
      edit: t('detail.edit'),
      pendingRevision: t('detail.pendingRevision'),
      error: t('posts.loadError'),
    },
  };
};

export type HostPostDetailView = ReturnType<typeof useHostPostDetail>;
