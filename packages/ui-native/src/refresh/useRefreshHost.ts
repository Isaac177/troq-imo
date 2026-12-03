import { useCallback, useRef, useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { Platform } from 'react-native';
import { haptic } from '../haptics/haptic';
import { useNativeTheme } from '../theme/useNativeTheme';
import { refreshHoldMs, refreshMinimumMs, refreshThreshold, type RefreshStatus } from './refreshTypes';
import { useRefreshSignals } from './useRefreshSignals';

type UseRefreshHostOptions = {
  onRefresh: () => Promise<unknown>;
  onRefreshError?: (error: unknown) => void;
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const useRefreshHost = ({ onRefresh, onRefreshError }: UseRefreshHostOptions) => {
  const colors = useNativeTheme();
  const [status, setStatus] = useState<RefreshStatus>('idle');
  const running = useRef(false);
  const armed = useRef(false);
  const signals = useRefreshSignals(status);
  const custom = Platform.OS === 'ios';

  const refresh = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    setStatus('refreshing');
    let outcome: RefreshStatus = 'success';
    try {
      await Promise.all([onRefresh(), wait(refreshMinimumMs)]);
    } catch (error) {
      outcome = 'error';
      onRefreshError?.(error);
    }
    setStatus(outcome);
    void (outcome === 'success' ? haptic.confirm() : haptic.failure());
    await wait(refreshHoldMs);
    setStatus('idle');
    running.current = false;
  }, [onRefresh, onRefreshError]);

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = event.nativeEvent.contentOffset.y;
      signals.scrollY.value = offset;
      if (!armed.current && !running.current && -offset >= refreshThreshold) {
        armed.current = true;
        void haptic.threshold();
      }
      if (armed.current && -offset < refreshThreshold * 0.5) armed.current = false;
    },
    [signals.scrollY],
  );

  return {
    custom,
    signals,
    scrollProps: { onScroll, scrollEventThrottle: 16 },
    controlProps: {
      refreshing: status !== 'idle',
      onRefresh: refresh,
      tintColor: 'transparent',
      colors: [colors.primary, colors.gold],
      progressBackgroundColor: colors.card,
    },
  };
};
