import { useState } from 'react';
import { formatDateTime } from '@mungini/utils';
import { buildAgreementColumns } from '@/hooks/agreements/agreementColumns';
import { agreementStatusTone } from '@/hooks/agreements/agreementStatus';
import { useAgreementActions } from '@/hooks/agreements/useAgreementActions';
import { useAgreementCopy } from '@/hooks/agreements/useAgreementCopy';
import { useAgreementDraftForm } from '@/hooks/agreements/useAgreementDraftForm';
import { useAgreementList } from '@/hooks/agreements/useAgreementList';
import type { AgreementView } from '@/types/agreements/agreements';

const STATUS_FILTERS = ['DRAFT', 'PUBLISHED', 'RETIRED'];
const BODY_EN = { key: 'bodyEn', labelKey: 'bodyEn' } as const;
const BODY_FR = { key: 'bodyFr', labelKey: 'bodyFr' } as const;

export const useAgreements = () => {
  const { translate, french } = useAgreementCopy();
  const list = useAgreementList(translate);
  const actions = useAgreementActions(translate, list.refresh);
  const create = useAgreementDraftForm(translate, list.refresh);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [previewShown, setPreviewShown] = useState(false);
  const selected = list.rows.find((row) => row.id === previewId) ?? null;

  const openPreview = (row: AgreementView) => {
    setPreviewId(row.id);
    setPreviewShown(true);
  };
  const closePreview = () => setPreviewShown(false);

  const blocksOf = (row: AgreementView) => {
    const ordered = french ? [BODY_FR, BODY_EN] : [BODY_EN, BODY_FR];
    return ordered.map((block) => {
      const text = row[block.key].trim();
      return { key: block.key, label: translate(block.labelKey), text: text || translate('bodyEmpty') };
    });
  };

  const preview = selected
    ? {
      title: translate('previewTitle'),
      versionLabel: translate('versionLabel', { version: selected.version }),
      statusLabel: translate(`statuses.${selected.status}`),
      statusTone: agreementStatusTone(selected.status),
      publishedLabel: selected.publishedAt
        ? `${translate('publishedOn')} ${formatDateTime(selected.publishedAt, list.timezone)}`
        : translate('notPublished'),
      updatedLabel: `${translate('updatedOn')} ${formatDateTime(selected.updatedAt, list.timezone)}`,
      blocks: blocksOf(selected),
      canPublish: selected.status === 'DRAFT',
      canRetire: selected.status === 'PUBLISHED',
      onPublish: () => actions.request(selected, 'publish'),
      onRetire: () => actions.request(selected, 'retire'),
      labels: { close: translate('close'), publish: translate('publish'), retire: translate('retire') },
    }
    : null;

  const pendingAction = actions.pending?.action ?? 'publish';
  const confirm = {
    open: actions.pending !== null && !actions.settled,
    title: translate(pendingAction === 'publish' ? 'publishTitle' : 'retireTitle'),
    description: actions.error ?? translate(pendingAction === 'publish' ? 'publishBody' : 'retireBody'),
    confirmLabel: translate(pendingAction === 'publish' ? 'publish' : 'retire'),
    cancelLabel: translate('cancel'),
    destructive: pendingAction === 'retire',
    busy: actions.busy,
    onConfirm: () => void actions.confirm(),
    onCancel: actions.cancel,
  };

  return {
    rows: list.rows,
    columns: buildAgreementColumns({ translate, french, timezone: list.timezone }),
    page: list.page,
    setPage: list.setPage,
    pageSize: list.pageSize,
    total: list.total,
    loading: list.loading,
    error: list.error,
    forbidden: list.forbidden,
    status: list.status,
    setStatus: list.setStatus,
    notice: actions.notice ?? create.notice,
    openPreview,
    closePreview,
    previewOpen: previewShown && preview !== null,
    preview,
    confirm,
    create,
    statusOptions: [
      { value: 'all', label: translate('allStatuses') },
      ...STATUS_FILTERS.map((value) => ({ value, label: translate(`statuses.${value}`) })),
    ],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      status: translate('status'),
      newDraft: translate('newDraft'),
      empty: translate('empty'),
      emptyHint: translate('emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
    },
  };
};

export type AgreementsView = ReturnType<typeof useAgreements>;
