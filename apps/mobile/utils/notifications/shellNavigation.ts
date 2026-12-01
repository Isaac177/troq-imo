import type { ShellTarget } from './deepLink';

type Listener = (target: ShellTarget) => void;

const listeners = new Set<Listener>();

export const subscribeShellNavigation = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const requestShellTarget = (target: ShellTarget) => {
  listeners.forEach((listener) => listener(target));
};
