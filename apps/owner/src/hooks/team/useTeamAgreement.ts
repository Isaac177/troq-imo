import { useEffect, useState } from 'react';
import type { SessionClient } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { acceptAgreement, getAgreement } from '@/services/team/team.api';
import type { OwnerAgreementView } from '@/types/team/team';
import { fillTemplate, useTeamCopy } from './useTeamCopy';

type Options = {
  client: SessionClient;
  ownerId: string;
  enabled: boolean;
  timeZone: string;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
};

export const useTeamAgreement = ({ client, ownerId, enabled, timeZone, onNotice, onError }: Options) => {
  const { copy, french } = useTeamCopy();
  const [state, setState] = useState<OwnerAgreementView | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled || !ownerId) {
      setState(null);
      setFailed(false);
      return;
    }
    let active = true;
    setLoading(true);
    setFailed(false);
    void getAgreement(client, ownerId).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setFailed(true);
        return;
      }
      setState(result.data);
    });
    return () => {
      active = false;
    };
  }, [client, enabled, ownerId]);

  const current = state?.current ?? null;
  const accepted = state?.accepted ?? false;
  const acceptedDate = state?.acceptedAt ? formatDateTime(state.acceptedAt, timeZone) : '';
  const publishedDate = current?.publishedAt ? formatDateTime(current.publishedAt, timeZone) : '';

  const confirm = async () => {
    if (!current) return;
    setBusy(true);
    const result = await acceptAgreement(client, ownerId, current.id);
    setBusy(false);
    if (result.error || !result.data) {
      onError(copy.error);
      return;
    }
    setState(result.data);
    setConfirmOpen(false);
    onNotice(copy.agreement.acceptedNotice);
  };

  return {
    visible: enabled,
    loading,
    failed,
    current,
    title: current ? (french ? current.titleFr : current.titleEn) || current.titleEn || current.titleFr : '',
    body: current ? (french ? current.bodyFr : current.bodyEn) || current.bodyEn || current.bodyFr : '',
    versionLabel: current ? fillTemplate(copy.agreement.version, { version: String(current.version) }) : '',
    publishedLabel: publishedDate ? fillTemplate(copy.agreement.publishedOn, { date: publishedDate }) : '',
    accepted,
    acceptedLabel: acceptedDate ? fillTemplate(copy.agreement.acceptedOn, { date: acceptedDate }) : copy.agreement.notAccepted,
    canAccept: enabled && Boolean(current) && !accepted,
    confirmOpen,
    openConfirm: () => setConfirmOpen(true),
    closeConfirm: () => {
      if (!busy) setConfirmOpen(false);
    },
    confirm,
    busy,
    acceptBody: current ? fillTemplate(copy.agreement.acceptBody, { version: String(current.version) }) : '',
    labels: {
      title: copy.agreement.title,
      description: copy.agreement.description,
      accept: copy.agreement.accept,
      accepted: copy.agreement.accepted,
      notAccepted: copy.agreement.notAccepted,
      acceptTitle: copy.agreement.acceptTitle,
      emptyTitle: copy.agreement.emptyTitle,
      emptyBody: copy.agreement.emptyBody,
      cancel: copy.cancel,
      error: copy.agreement.error,
    },
  };
};

export type TeamAgreementPanelView = ReturnType<typeof useTeamAgreement>;
