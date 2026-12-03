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

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -1.5 * progress.value }, { scale: 1 + 0.1 * progress.value }],
  }));

  const press = () => {
    if (!active) void haptic.toggle();
    onSelect();
  };

  return {
    press,
    iconStyle,
    iconColor: active ? colors.primary : colors.mutedForeground,
  };
};
