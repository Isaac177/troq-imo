import { useCallback, useEffect, useState } from 'react';
import type { AuthChannel, AuthDraft, AuthTab } from '@/types/auth/auth';
import { emptyDraft, readDraft, writeDraft } from '@/utils/auth/authDraftStore';

export const useAuthDraft = () => {
  const [draft, setDraft] = useState<AuthDraft>(emptyDraft);
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');

  useEffect(() => {
    setDraft(readDraft());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeDraft(draft);
  }, [draft, ready]);

  const setTab = useCallback((tab: AuthTab) => setDraft((current) => ({ ...current, tab })), []);
  const setChannel = useCallback((channel: AuthChannel) => setDraft((current) => ({ ...current, channel })), []);
  const setEmail = useCallback((email: string) => setDraft((current) => ({ ...current, email })), []);
  const setPhone = useCallback((phone: string) => setDraft((current) => ({ ...current, phone })), []);

  return { ...draft, ready, password, setPassword, setTab, setChannel, setEmail, setPhone };
};

export type AuthDraftState = ReturnType<typeof useAuthDraft>;
