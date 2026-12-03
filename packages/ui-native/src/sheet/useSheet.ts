import { useEffect, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motionDuration, motionEasing } from '../motion/motion';
import { useReduceMotion } from '../motion/useReduceMotion';

type UseSheetOptions = {
  visible: boolean;
};

export const useSheet = ({ visible }: UseSheetOptions) => {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const progress = useSharedValue(0);
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      progress.value = withTiming(1, { duration: reduceMotion ? 120 : motionDuration.slow, easing: motionEasing });
      return;
    }
    progress.value = withTiming(0, { duration: reduceMotion ? 120 : motionDuration.base, easing: motionEasing });
    const timer = setTimeout(() => setMounted(false), motionDuration.slow);
    return () => clearTimeout(timer);
  }, [visible, progress, reduceMotion]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value * 0.45 }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: reduceMotion ? 0 : (1 - progress.value) * height }],
    opacity: reduceMotion ? progress.value : 1,
  }));

  return {
    mounted,
    backdropStyle,
    sheetStyle,
    maxHeight: Math.round(height * 0.92),
    bottomInset: insets.bottom,
  };
};
