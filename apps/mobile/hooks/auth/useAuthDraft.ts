import { useCallback, useEffect, useState } from 'react';
import type { AuthChannel, AuthDraft, AuthTab } from '@/types/auth/auth';
import { readDraft, writeDraft } from '@/utils/auth/authDraftStore';

export const useAuthDraft = () => {
  const [draft, setDraft] = useState<AuthDraft>(readDraft);
  const [password, setPassword] = useState('');

  useEffect(() => {
    writeDraft(draft);
  }, [draft]);

  const setTab = useCallback((tab: AuthTab) => setDraft((current) => ({ ...current, tab })), []);
  const setChannel = useCallback((channel: AuthChannel) => setDraft((current) => ({ ...current, channel })), []);
  const setEmail = useCallback((email: string) => setDraft((current) => ({ ...current, email })), []);
  const setPhone = useCallback((phone: string) => setDraft((current) => ({ ...current, phone })), []);

  return { ...draft, password, setPassword, setTab, setChannel, setEmail, setPhone };
};

export type AuthDraftState = ReturnType<typeof useAuthDraft>;
