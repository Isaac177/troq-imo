import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useReduceMotion } from '../motion/useReduceMotion';
import { refreshThreshold, type RefreshSignals, type RefreshStatus } from './refreshTypes';

const popEasing = Easing.bezier(0.34, 1.56, 0.64, 1);

export const useRefreshSignals = (status: RefreshStatus): RefreshSignals => {
  const reduceMotion = useReduceMotion();
  const scrollY = useSharedValue(0);
  const holding = useSharedValue(0);
  const loop = useSharedValue(0);
  const busy = useSharedValue(0);
  const done = useSharedValue(0);
  const failed = useSharedValue(0);

  const progress = useDerivedValue(() => (holding.value === 1 ? 1 : Math.min(Math.max(-scrollY.value / refreshThreshold, 0), 1.5)));

  useEffect(() => {
    holding.value = status === 'idle' ? 0 : 1;
    if (status === 'refreshing') {
      done.value = 0;
      failed.value = 0;
      busy.value = withTiming(1, { duration: 200 });
      loop.value = 0;
      if (!reduceMotion) loop.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.linear }), -1, false);
      return;
    }
    if (status === 'idle') {
      cancelAnimation(loop);
      busy.value = withTiming(0, { duration: 200 });
      done.value = withDelay(450, withTiming(0, { duration: 0 }));
      failed.value = withDelay(450, withTiming(0, { duration: 0 }));
      loop.value = withDelay(450, withTiming(0, { duration: 0 }));
      return;
    }
    failed.value = status === 'error' ? 1 : 0;
    done.value = withTiming(1, { duration: reduceMotion ? 120 : 650, easing: popEasing });
  }, [status, reduceMotion, holding, loop, busy, done, failed]);

  return { scrollY, progress, loop, busy, done, failed };
};
