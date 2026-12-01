import { useState, type FormEvent } from 'react';
import { useSession } from '@mungini/session';
import type { AuthDraftState } from '@/hooks/auth/useAuthDraft';
import type { BotGuard } from '@/hooks/auth/useBotGuard';
import { authErrorKey } from '@/utils/auth/authErrors';
import { contactValue, validContact } from '@/utils/auth/authValidation';

export const useLoginFlow = (draft: AuthDraftState, guard: BotGuard) => {
  const { login, busy } = useSession();
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const submit = async (event: FormEvent, onDone: () => void) => {
    event.preventDefault();
    setErrorKey(null);
    const verdict = guard.verify();
    if (verdict === 'locked') return setErrorKey('locked');
    if (verdict === 'bot') return setErrorKey('botBlocked');
    if (!validContact(draft.channel, draft.email, draft.phone)) {
      return setErrorKey(draft.channel === 'email' ? 'contactInvalidEmail' : 'contactInvalidPhone');
    }
    if (!draft.password) return setErrorKey('passwordRequired');
    let code: string | null;
    try {
      code = await login(contactValue(draft.channel, draft.email, draft.phone), draft.password);
    } catch {
      return setErrorKey('network');
    }
    if (code) {
      guard.fail();
      return setErrorKey(authErrorKey(code, draft.channel));
    }
    guard.succeed();
    draft.setPassword('');
    onDone();
  };

  return { submit, busy, errorKey, clearError: () => setErrorKey(null) };
};
