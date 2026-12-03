import { useEffect } from 'react';
import { Easing, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useReduceMotion } from '../motion/useReduceMotion';

const drawEasing = Easing.bezier(0.4, 0, 0.2, 1);
const popEasing = Easing.bezier(0.34, 1.56, 0.64, 1);

export const useLogoProgress = (delay: number, duration: number, pop: boolean) => {
  const progress = useSharedValue(0);
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    progress.value = withDelay(delay * 1000, withTiming(1, { duration: duration * 1000, easing: pop ? popEasing : drawEasing }));
  }, [delay, duration, pop, progress, reduceMotion]);

  return progress;
};
