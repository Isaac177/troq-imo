const KEY = 'mungini-auth-lock';

export const MIN_FILL_MS = 900;
export const MAX_FAILURES = 5;
export const LOCK_MS = 60_000;
export const RESEND_MS = 60_000;

type LockState = { count: number; until: number };

const read = (): LockState => {
  if (typeof window === 'undefined') return { count: 0, until: 0 };
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(KEY) ?? '{}') as Partial<LockState>;
    return { count: Number(parsed.count) || 0, until: Number(parsed.until) || 0 };
  } catch {
    return { count: 0, until: 0 };
  }
};

const write = (state: LockState) => {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    return;
  }
};

export const lockedUntil = (): number => {
  const state = read();
  return state.until > Date.now() ? state.until : 0;
};

export const recordFailure = (): number => {
  const state = read();
  const count = state.until > Date.now() ? state.count : state.count + 1;
  if (count >= MAX_FAILURES) {
    const until = Date.now() + LOCK_MS;
    write({ count: 0, until });
    return until;
  }
  write({ count, until: 0 });
  return 0;
};

export const clearFailures = () => write({ count: 0, until: 0 });

export const looksAutomated = (input: { honeypot: string; shownAt: number; signals: number }): boolean =>
  input.honeypot.trim() !== '' || Date.now() - input.shownAt < MIN_FILL_MS || input.signals < 1;
