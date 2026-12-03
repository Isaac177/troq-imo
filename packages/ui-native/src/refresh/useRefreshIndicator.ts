import { useAnimatedStyle } from 'react-native-reanimated';
import { useNativeTheme } from '../theme/useNativeTheme';
import type { RefreshPalette, RefreshSignals } from './refreshTypes';

export const useRefreshIndicator = (signals: RefreshSignals, height: number, anchor: 'top' | 'center') => {
  const colors = useNativeTheme();
  const palette: RefreshPalette = { primary: colors.primary, gold: colors.gold, destructive: colors.destructive };

  const style = useAnimatedStyle(() => {
    const revealed = Math.max(-signals.scrollY.value, 0);
    const shake = signals.failed.value === 1 ? Math.sin(signals.done.value * Math.PI * 6) * (1 - signals.done.value) * 7 : 0;
    if (anchor === 'top') {
      return { opacity: 1, transform: [{ translateX: shake }] };
    }
    return {
      opacity: Math.min(1, signals.progress.value * 2.5),
      transform: [{ translateY: revealed / 2 - height / 2 }, { translateX: shake }, { scale: 0.55 + 0.45 * Math.min(signals.progress.value, 1) }],
    };
  });

  return { palette, style };
};
