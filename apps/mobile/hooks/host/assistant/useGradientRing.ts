import { useEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useNativeTheme } from '@mungini/ui-native';

const spinMs = 4200;

export const useGradientRing = (active: boolean) => {
  const colors = useNativeTheme();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const angle = useSharedValue(0);

  useEffect(() => {
    if (!active) {
      cancelAnimation(angle);
      return;
    }
    angle.value = 0;
    angle.value = withRepeat(withTiming(360, { duration: spinMs, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(angle);
  }, [active, angle]);

  const side = Math.ceil(Math.hypot(box.width, box.height));
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.value}deg` }] }));

  return {
    side,
    spin,
    stops: [colors.primary, colors.tonePlace, colors.tonePeople, colors.toneAttention, colors.primary],
    onLayout: (event: LayoutChangeEvent) => setBox({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height }),
  };
};
