import { useState } from 'react';
import { useSession } from '@mungini/session';
import { agreementMessage } from '@/hooks/agreements/agreementMessages';
import type { AgreementTranslate } from '@/hooks/agreements/useAgreementCopy';
import { createAgreement } from '@/services/agreements/agreements.api';
import type { AgreementDraftField, AgreementDraftInput } from '@/types/agreements/agreements';

const EMPTY_DRAFT: AgreementDraftInput = { titleEn: '', titleFr: '', bodyEn: '', bodyFr: '' };

export const useAgreementDraftForm = (translate: AgreementTranslate, onSaved: () => void) => {
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<AgreementDraftInput>(EMPTY_DRAFT);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const valid = Object.values(values).every((value) => value.trim().length > 0);

  const setField = (field: AgreementDraftField) => (value: string) => setValues((current) => ({ ...current, [field]: value }));
  const openDialog = () => {
    setValues(EMPTY_DRAFT);
    setError(null);
    setOpen(true);
  };
  const closeDialog = () => {
    if (busy) return;
    setOpen(false);
  };

  const submit = async () => {
    if (!valid) {
      setError(translate('errors.MALFORMED_REQUEST'));
      return;
    }
    setBusy(true);
    setError(null);
    const result = await createAgreement(client, {
      titleEn: values.titleEn.trim(),
      titleFr: values.titleFr.trim(),
      bodyEn: values.bodyEn.trim(),
      bodyFr: values.bodyFr.trim(),
    });
    setBusy(false);
    if (result.error || !result.data) {
      setError(agreementMessage(translate, result.error));
      return;
    }
    setOpen(false);
    setNotice(translate('draftSaved'));
    onSaved();
  };

  return {
    open,
    values,
    setField,
    valid,
    busy,
    error,
    notice,
    openDialog,
    closeDialog,
    submit,
    labels: {
      title: translate('createTitle'),
      description: translate('createBody'),
      titleEn: translate('fieldTitleEn'),
      titleFr: translate('fieldTitleFr'),
      bodyEn: translate('fieldBodyEn'),
      bodyFr: translate('fieldBodyFr'),
      save: translate('saveDraft'),
      cancel: translate('cancel'),
    },
  };
};

export type AgreementDraftForm = ReturnType<typeof useAgreementDraftForm>;
