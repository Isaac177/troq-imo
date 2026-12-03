import { useEffect } from 'react';
import { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { haptic, motionSpring, motionTiming, useNativeTheme, useReduceMotion } from '@mungini/ui-native';

type Options = {
  active: boolean;
  onSelect: () => void;
};

export const useTabBarItem = ({ active, onSelect }: Options) => {
  const colors = useNativeTheme();
  const reduceMotion = useReduceMotion();
  const progress = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion ? withTiming(active ? 1 : 0, motionTiming.fast) : withSpring(active ? 1 : 0, motionSpring.gesture);
  }, [active, progress, reduceMotion]);

  const pillStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, progress.value)),
    transform: [{ scaleX: 0.4 + 0.6 * progress.value }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -1.5 * progress.value }, { scale: 1 + 0.1 * progress.value }],
  }));

  const press = () => {
    if (!active) void haptic.toggle();
    onSelect();
  };

  return {
    press,
    pillStyle,
    iconStyle,
    pillColor: colors.goldSoft,
    iconColor: active ? colors.primary : colors.mutedForeground,
  };
};
