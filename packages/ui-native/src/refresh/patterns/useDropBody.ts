import { useAnimatedProps } from 'react-native-reanimated';
import type { PatternProps } from '../refreshTypes';
import { clamp01, easeOut } from './patternMath';
import { ringCenterX } from './ringGeometry';

export const dropRestY = 36;

export const useDropBody = ({ signals }: Pick<PatternProps, 'signals'>) =>
  useAnimatedProps(() => {
    const p = signals.progress.value;
    const reach = easeOut(Math.min(p, 1));
    const over = Math.max(p - 1, 0);
    const cy = 8 + 28 * reach + 16 * over;
    const r = 5 + 8 * reach + 1.5 * over;
    const neck = Math.max(0.8, 9 * Math.pow(1 - reach, 1.3) + 1.6 * (1 - Math.min(over * 2, 1))) * (1 - clamp01(signals.busy.value * 1.5));
    const x = ringCenterX;
    const d = `M${x - neck - 5} 0 C${x - neck} ${cy * 0.5} ${x - r} ${cy - r * 1.15} ${x - r} ${cy} A${r} ${r} 0 1 0 ${x + r} ${cy} C${x + r} ${cy - r * 1.15} ${x + neck} ${cy * 0.5} ${x + neck + 5} 0 Z`;
    const hidden = clamp01(signals.busy.value + signals.done.value * 5);
    return { d, opacity: clamp01(p * 3) * (1 - hidden) };
  });
