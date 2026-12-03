import type { SharedValue } from 'react-native-reanimated';

export type RefreshStatus = 'idle' | 'refreshing' | 'success' | 'error';

export type RefreshPattern = 'drop';

export type RefreshSignals = {
  scrollY: SharedValue<number>;
  progress: SharedValue<number>;
  loop: SharedValue<number>;
  busy: SharedValue<number>;
  done: SharedValue<number>;
  failed: SharedValue<number>;
};

export type RefreshPalette = {
  primary: string;
  gold: string;
  destructive: string;
};

export type PatternProps = {
  signals: RefreshSignals;
  palette: RefreshPalette;
  size: number;
  width: number;
};

export const refreshThreshold = 72;
export const refreshHoldMs = 900;
export const refreshMinimumMs = 700;
