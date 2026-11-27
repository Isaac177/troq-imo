import { useState } from 'react';
import { useSession } from '@mungini/session';
import { agreementMessage } from '@/hooks/agreements/agreementMessages';
import type { AgreementTranslate } from '@/hooks/agreements/useAgreementCopy';
import { changeAgreementStatus } from '@/services/agreements/agreements.api';
import type { AgreementAction, AgreementView } from '@/types/agreements/agreements';

type PendingChange = { row: AgreementView; action: AgreementAction };

export const useAgreementActions = (translate: AgreementTranslate, onUpdated: () => void) => {
  const { client } = useSession();
  const [pending, setPending] = useState<PendingChange | null>(null);
  const [settled, setSettled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const request = (row: AgreementView, action: AgreementAction) => {
    setError(null);
    setSettled(false);
    setPending({ row, action });
  };
  const cancel = () => {
    if (busy) return;
    setSettled(false);
    setPending(null);
  };

  const confirm = async () => {
    if (!pending) return;
    setBusy(true);
    setError(null);
    const result = await changeAgreementStatus(client, pending.row.id, pending.action);
    setBusy(false);
    if (result.error || !result.data) {
      setError(agreementMessage(translate, result.error));
      return;
    }
    setNotice(translate(pending.action === 'publish' ? 'published' : 'retired'));
    setSettled(true);
    onUpdated();
  };

  return { pending, settled, request, cancel, confirm, busy, error, notice };
};
