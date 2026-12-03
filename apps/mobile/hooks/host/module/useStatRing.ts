import { useNativeTheme } from '@mungini/ui-native';
import { statLevelColor } from '@/utils/host/statLevel';

export const useStatRing = (ratio: number, size: number, stroke: number, tone: 'level' | 'neutral') => {
  const colors = useNativeTheme();
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.max(0, Math.min(1, ratio));

  return {
    center: size / 2,
    radius,
    stroke,
    track: colors.muted,
    color: tone === 'level' ? statLevelColor(safe, colors) : colors.primary,
    dash: circumference,
    offset: circumference * (1 - safe),
    percent: `${Math.round(safe * 100)}%`,
  };
};
