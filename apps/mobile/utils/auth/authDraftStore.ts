import type { AuthDraft } from '@/types/auth/auth';

export const emptyDraft: AuthDraft = { tab: 'login', channel: 'email', email: '', phone: '' };

let current: AuthDraft = emptyDraft;

export const readDraft = (): AuthDraft => current;

export const writeDraft = (draft: AuthDraft) => {
  const phone = draft.phone.replace(/\D/g, '').length > 6 ? draft.phone : '';
  current = { ...draft, phone };
};
