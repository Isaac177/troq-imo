import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { motionEasing } from '../motion/motion';
import { useReduceMotion } from '../motion/useReduceMotion';
import { useNativeTheme } from '../theme/useNativeTheme';

export const useSkeleton = () => {
  const opacity = useSharedValue(0.35);
  const reduceMotion = useReduceMotion();
  const colors = useNativeTheme();

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(opacity);
      opacity.value = 0.5;
      return;
    }
    opacity.value = withRepeat(withTiming(0.8, { duration: 900, easing: motionEasing }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity, reduceMotion]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return [StyleSheet.absoluteFill, { backgroundColor: colors.border }, pulse];
};
