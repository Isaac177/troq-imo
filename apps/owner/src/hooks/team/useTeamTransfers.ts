import { useEffect, useMemo, useState } from 'react';
import type { SessionClient } from '@mungini/session';
import type { StatusTone } from '@mungini/theme/tones';
import { formatDateTime } from '@mungini/utils';
import type { MemberView } from '@/services/owner/owner.api';
import { acceptTransfer, cancelTransfer, createTransfer, listTransfers } from '@/services/team/team.api';
import type { TransferView } from '@/types/team/team';
import { fillTemplate, useTeamCopy } from './useTeamCopy';

const DAY_OPTIONS = [1, 3, 7, 14, 30];
const DEFAULT_DAYS = 7;
const STATUS_TONES: Record<string, StatusTone> = {
  PENDING: 'warning',
  ACCEPTED: 'success',
  CANCELLED: 'muted',
  EXPIRED: 'danger',
};

type Options = {
  client: SessionClient;
  ownerId: string;
  userId: string;
  isPrimary: boolean;
  timeZone: string;
  members: MemberView[];
  onCompleted: () => Promise<void>;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
};

const displayName = (member: MemberView) => [member.firstName, member.lastName].filter(Boolean).join(' ') || member.email || member.userId;

const expiredTransfer = (transfer: TransferView) => transfer.status === 'PENDING' && new Date(transfer.expiresAt).getTime() <= Date.now();

export type TeamTransferRow = {
  transfer: TransferView;
  fromName: string;
  toName: string;
  statusLabel: string;
  tone: StatusTone;
  requestedLabel: string;
  expiresLabel: string;
  expired: boolean;
  canAccept: boolean;
  canCancel: boolean;
};

export const useTeamTransfers = ({ client, ownerId, userId, isPrimary, timeZone, members, onCompleted, onNotice, onError }: Options) => {
  const { copy } = useTeamCopy();
  const [transfers, setTransfers] = useState<TransferView[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [targetId, setTargetId] = useState('');
  const [days, setDays] = useState(String(DEFAULT_DAYS));
  const [confirmCreateOpen, setConfirmCreateOpen] = useState(false);
  const [acceptTarget, setAcceptTarget] = useState<TransferView | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!ownerId) {
      setTransfers([]);
      return;
    }
    let active = true;
    setLoading(true);
    setFailed(false);
    void listTransfers(client, ownerId).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setFailed(true);
        return;
      }
      setTransfers(result.data);
    });
    return () => {
      active = false;
    };
  }, [client, ownerId]);

  const targetOptions = useMemo(
    () => members.filter((member) => member.userId !== userId).map((member) => ({ value: member.userId, label: displayName(member) })),
    [members, userId],
  );

  const dayOptions = useMemo(
    () => DAY_OPTIONS.map((value) => ({ value: String(value), label: `${value} ${value === 1 ? copy.transfers.day : copy.transfers.days}` })),
    [copy],
  );

  const rows = useMemo<TeamTransferRow[]>(
    () =>
      transfers.map((transfer) => {
        const expired = expiredTransfer(transfer);
        const statusKey = expired ? 'EXPIRED' : transfer.status;
        const statuses = copy.transfers.statuses as Record<string, string>;
        const pending = transfer.status === 'PENDING' && !expired;
        return {
          transfer,
          fromName: transfer.fromName || transfer.fromUserId,
          toName: transfer.toName || transfer.toUserId,
          statusLabel: statuses[statusKey] ?? transfer.status,
          tone: STATUS_TONES[statusKey] ?? 'neutral',
          requestedLabel: formatDateTime(transfer.requestedAt, timeZone),
          expiresLabel: formatDateTime(transfer.expiresAt, timeZone),
          expired,
          canAccept: pending && transfer.toUserId === userId,
          canCancel: pending && transfer.fromUserId === userId,
        };
      }),
    [transfers, copy, timeZone, userId],
  );

  const hasIncoming = rows.some((row) => row.canAccept);
  const targetName = targetOptions.find((option) => option.value === targetId)?.label ?? '';

  const openCreate = () => {
    setTargetId('');
    setDays(String(DEFAULT_DAYS));
    setCreateOpen(true);
  };

  const closeCreate = () => {
    if (busy) return;
    setConfirmCreateOpen(false);
    setCreateOpen(false);
  };

  const openConfirmCreate = () => {
    if (!targetId) return;
    setConfirmCreateOpen(true);
  };

  const closeConfirmCreate = () => {
    if (!busy) setConfirmCreateOpen(false);
  };

  const submitCreate = async () => {
    if (!targetId) return;
    setBusy(true);
    const result = await createTransfer(client, ownerId, targetId, Number(days) || DEFAULT_DAYS);
    setBusy(false);
    if (result.error || !result.data) {
      onError(copy.transfers.error);
      return;
    }
    const created = result.data;
    setTransfers((current) => [created, ...current]);
    setConfirmCreateOpen(false);
    setCreateOpen(false);
    onNotice(copy.transfers.sentNotice);
    await onCompleted();
  };

  const openAccept = (transfer: TransferView) => {
    setAcceptTarget(transfer);
  };

  const closeAccept = () => {
    if (!busy) setAcceptTarget(null);
  };

  const confirmAccept = async () => {
    if (!acceptTarget) return;
    setBusy(true);
    const result = await acceptTransfer(client, ownerId, acceptTarget.id);
    setBusy(false);
    if (result.error || !result.data) {
      onError(copy.transfers.error);
      return;
    }
    const updated = result.data;
    setTransfers((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    setAcceptTarget(null);
    onNotice(copy.transfers.acceptedNotice);
    await onCompleted();
  };

  const cancel = async (transfer: TransferView) => {
    setBusy(true);
    const result = await cancelTransfer(client, ownerId, transfer.id);
    setBusy(false);
    if (result.error || !result.data) {
      onError(copy.transfers.error);
      return;
    }
    const updated = result.data;
    setTransfers((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    onNotice(copy.transfers.cancelledNotice);
    await onCompleted();
  };

  return {
    visible: isPrimary || hasIncoming,
    loading,
    failed,
    rows,
    empty: rows.length === 0,
    canCreate: isPrimary,
    canCancel: isPrimary,
    createOpen,
    openCreate,
    closeCreate,
    targetOptions,
    targetId,
    setTargetId,
    days,
    setDays,
    dayOptions,
    expiryLabel: copy.transfers.expires,
    confirmCreateOpen,
    openConfirmCreate,
    closeConfirmCreate,
    confirmCreateBody: fillTemplate(copy.transfers.confirmBody, { name: targetName }),
    submitCreate,
    acceptTarget,
    openAccept,
    closeAccept,
    confirmAccept,
    acceptBody: copy.transfers.acceptBody,
    cancel,
    busy,
    labels: {
      title: copy.transfers.title,
      description: copy.transfers.description,
      empty: copy.transfers.empty,
      create: copy.transfers.create,
      createTitle: copy.transfers.createTitle,
      createDescription: copy.transfers.createDescription,
      target: copy.transfers.target,
      targetPlaceholder: copy.transfers.targetPlaceholder,
      send: copy.transfers.send,
      confirmTitle: copy.transfers.confirmTitle,
      confirmSend: copy.transfers.confirmSend,
      accept: copy.transfers.accept,
      acceptTitle: copy.transfers.acceptTitle,
      acceptConfirm: copy.transfers.acceptConfirm,
      cancelRequest: copy.transfers.cancel,
      requested: copy.transfers.requested,
      expiresAt: copy.transfers.expiresAt,
      from: copy.transfers.from,
      to: copy.transfers.to,
      noTargets: copy.transfers.noTargets,
      error: copy.transfers.error,
      cancel: copy.cancel,
    },
  };
};

export type TeamTransfersView = ReturnType<typeof useTeamTransfers>;
