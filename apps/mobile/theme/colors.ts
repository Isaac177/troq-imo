import { nativeTokens } from '@mungini/ui-native';

export type ThemeColors = {
  background: string;
  card: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  primary: string;
  primaryForeground: string;
  destructive: string;
  success: string;
  warning: string;
  info: string;
};

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

const pick = (tokens: ThemeColors): ThemeColors => ({
  background: tokens.background,
  card: tokens.card,
  foreground: tokens.foreground,
  muted: tokens.muted,
  mutedForeground: tokens.mutedForeground,
  border: tokens.border,
  primary: tokens.primary,
  primaryForeground: tokens.primaryForeground,
  destructive: tokens.destructive,
  success: tokens.success,
  warning: tokens.warning,
  info: tokens.info,
});

export const lightColors: ThemeColors = pick(nativeTokens.light);

export const darkColors: ThemeColors = pick(nativeTokens.dark);

export const statusTone = (colors: ThemeColors, tone: StatusTone): string => {
  if (tone === 'success') return colors.success;
  if (tone === 'warning') return colors.warning;
  if (tone === 'danger') return colors.destructive;
  return colors.mutedForeground;
};
