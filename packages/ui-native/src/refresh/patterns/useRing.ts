import { useAnimatedProps } from 'react-native-reanimated';
import type { PatternProps } from '../refreshTypes';
import { clamp01, easeOut } from './patternMath';
import { ringCircumference } from './ringGeometry';

type Inputs = Pick<PatternProps, 'signals' | 'palette'>;

export const useRingTrack = ({ signals, palette }: Inputs) =>
  useAnimatedProps(() => ({
    opacity: 0.22 * signals.busy.value,
    stroke: signals.failed.value === 1 ? palette.destructive : palette.primary,
  }));

export const useRingArc = ({ signals, palette }: Inputs) =>
  useAnimatedProps(() => {
    const done = easeOut(signals.done.value);
    const length = ringCircumference * (0.34 + 0.66 * done);
    const start = signals.loop.value * ringCircumference;
    return {
      strokeDasharray: [length, Math.max(ringCircumference - length, 0.001)],
      strokeDashoffset: -start * (1 - done),
      opacity: signals.busy.value * (1 - clamp01((signals.done.value - 0.55) * 2.2)),
      stroke: signals.failed.value === 1 ? palette.destructive : palette.gold,
    };
  });
