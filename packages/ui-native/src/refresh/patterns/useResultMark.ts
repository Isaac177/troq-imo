import { useAnimatedProps } from 'react-native-reanimated';
import type { PatternProps } from '../refreshTypes';
import { clamp01 } from './patternMath';

export const useResultMark = ({ signals, palette }: Pick<PatternProps, 'signals' | 'palette'>) => {
  const check = useAnimatedProps(() => ({
    strokeDashoffset: 1 - clamp01((signals.done.value - 0.4) / 0.6),
    opacity: signals.failed.value === 1 ? 0 : clamp01((signals.done.value - 0.3) * 6),
  }));
  const cross = useAnimatedProps(() => ({
    strokeDashoffset: 1 - clamp01((signals.done.value - 0.4) / 0.6),
    opacity: signals.failed.value === 1 ? clamp01((signals.done.value - 0.3) * 6) : 0,
  }));
  return { check, cross, color: palette.gold, errorColor: palette.destructive };
};
