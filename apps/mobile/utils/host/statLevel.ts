import type { NativeThemeColors } from '@mungini/ui-native';

export const statLevelColor = (ratio: number, colors: NativeThemeColors): string => {
  if (ratio >= 0.9) return colors.destructive;
  if (ratio >= 0.65) return colors.toneAttention;
  return colors.success;
};
