export const MIN_FILL_MS = 900;
export const MAX_FAILURES = 5;
export const LOCK_MS = 60_000;
export const RESEND_MS = 60_000;

type LockState = { count: number; until: number };

let state: LockState = { count: 0, until: 0 };

export const lockedUntil = (): number => (state.until > Date.now() ? state.until : 0);

export const recordFailure = (): number => {
  const count = state.until > Date.now() ? state.count : state.count + 1;
  if (count >= MAX_FAILURES) {
    const until = Date.now() + LOCK_MS;
    state = { count: 0, until };
    return until;
  }
  state = { count, until: 0 };
  return 0;
};

export const clearFailures = () => {
  state = { count: 0, until: 0 };
};

export const looksAutomated = (input: { honeypot: string; shownAt: number; signals: number }): boolean =>
  input.honeypot.trim() !== '' || Date.now() - input.shownAt < MIN_FILL_MS || input.signals < 1;
