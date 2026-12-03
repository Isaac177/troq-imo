import type { ShellTarget } from './deepLink';

type Listener = (target: ShellTarget) => void;

const listeners = new Set<Listener>();
let pending: ShellTarget | null = null;

export const subscribeShellNavigation = (listener: Listener) => {
  listeners.add(listener);
  if (pending) {
    const waiting = pending;
    pending = null;
    listener(waiting);
  }
  return () => {
    listeners.delete(listener);
  };
};

export const requestShellTarget = (target: ShellTarget) => {
  if (listeners.size === 0) {
    pending = target;
    return;
  }
  listeners.forEach((listener) => listener(target));
};
