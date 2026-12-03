import { useNativeTheme } from '@mungini/ui-native';

type Item = { key: string; label: string; value: number; display: string };

export const useDonut = (items: Item[], size: number, stroke: number) => {
  const colors = useNativeTheme();
  const palette = [colors.primary, colors.tonePlace, colors.toneAttention, colors.tonePeople, colors.toneProblem];
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let offset = 0;

  const segments = items.map((item, index) => {
    const length = total > 0 ? (item.value / total) * circumference : 0;
    const segment = { key: item.key, color: palette[index % palette.length] ?? colors.primary, dash: `${Math.max(0, length - 2)} ${circumference}`, offset: -offset };
    offset += length;
    return segment;
  });

  return {
    center: size / 2,
    radius,
    track: colors.muted,
    total,
    segments,
    legend: items.map((item, index) => ({ key: item.key, label: item.label, display: item.display, color: palette[index % palette.length] ?? colors.primary })),
  };
};
