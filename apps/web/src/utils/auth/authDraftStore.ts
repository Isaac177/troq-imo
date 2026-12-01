import type { AuthDraft } from '@/types/auth/auth';

const KEY = 'mungini-auth-draft';

export const emptyDraft: AuthDraft = { tab: 'login', channel: 'email', email: '', phone: '' };

export const readDraft = (): AuthDraft => {
  if (typeof window === 'undefined') return emptyDraft;
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(KEY) ?? '{}') as Partial<AuthDraft>;
    return {
      tab: parsed.tab === 'register' ? 'register' : 'login',
      channel: parsed.channel === 'whatsapp' ? 'whatsapp' : 'email',
      email: typeof parsed.email === 'string' ? parsed.email.slice(0, 254) : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone.slice(0, 20) : '',
    };
  } catch {
    return emptyDraft;
  }
};

export const writeDraft = (draft: AuthDraft) => {
  try {
    const phone = draft.phone.replace(/\D/g, '').length > 6 ? draft.phone : '';
    window.sessionStorage.setItem(KEY, JSON.stringify({ ...draft, phone }));
  } catch {
    return;
  }
};

export const clearDraft = () => {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    return;
  }
};
