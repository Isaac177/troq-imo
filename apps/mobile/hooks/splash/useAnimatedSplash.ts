import { useEffect, useState } from 'react';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { hideAsync, preventAutoHideAsync } from 'expo-splash-screen';
import { i18n } from '@/i18n/instance';

const LOGO_SPEED = 2.2;
const MIN_VISIBLE_MS = 1900;
const FADE_MS = 320;
const SPLASH_BACKGROUND = '#ffffff';

void preventAutoHideAsync().catch(() => undefined);

export const useAnimatedSplash = (ready: boolean) => {
  const [visible, setVisible] = useState(true);
  const [elapsed, setElapsed] = useState(false);
  const opacity = useSharedValue(1);

  useEffect(() => {
    void hideAsync().catch(() => undefined);
    const timer = setTimeout(() => setElapsed(true), MIN_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || !elapsed) return;
    opacity.value = withTiming(0, { duration: FADE_MS });
    const timer = setTimeout(() => setVisible(false), FADE_MS);
    return () => clearTimeout(timer);
  }, [ready, elapsed, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const label = (i18n.getFixedT(i18n.language, 'common') as unknown as (key: string) => string)('appName');

  return {
    label,
    visible,
    style,
    speed: LOGO_SPEED,
    backgroundColor: SPLASH_BACKGROUND,
  };
};
