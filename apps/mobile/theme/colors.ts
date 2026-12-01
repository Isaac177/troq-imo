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

export const lightColors: ThemeColors = {
  background: '#ffffff',
  card: '#ffffff',
  foreground: '#334155',
  muted: '#f1f5f9',
  mutedForeground: '#64748b',
  border: '#e2e8f0',
  primary: '#1D7C4C',
  primaryForeground: '#ffffff',
  destructive: '#b91c1c',
  success: '#047857',
  warning: '#b45309',
  info: '#0284c7',
};

export const darkColors: ThemeColors = {
  background: '#171717',
  card: '#141414',
  foreground: '#f5f5f5',
  muted: '#262626',
  mutedForeground: '#adadad',
  border: '#333333',
  primary: '#298E5C',
  primaryForeground: '#ffffff',
  destructive: '#f25454',
  success: '#34d399',
  warning: '#fbbf24',
  info: '#38bdf8',
};

export const statusTone = (colors: ThemeColors, tone: StatusTone): string => {
  if (tone === 'success') return colors.success;
  if (tone === 'warning') return colors.warning;
  if (tone === 'danger') return colors.destructive;
  return colors.mutedForeground;
};
