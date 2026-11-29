import type { StatusTone } from '@mungini/theme/tones';

export const usageGradients: Record<StatusTone, string> = {
  success: 'bg-linear-to-br from-success/35 via-success/10 to-card',
  warning: 'bg-linear-to-br from-warning/40 via-warning/10 to-card',
  danger: 'bg-linear-to-br from-destructive/35 via-destructive/10 to-card',
  info: 'bg-linear-to-br from-info/35 via-info/10 to-card',
  primary: 'bg-linear-to-br from-primary/35 via-primary/10 to-card',
  neutral: 'bg-linear-to-br from-muted via-muted/50 to-card',
  muted: 'bg-linear-to-br from-muted via-muted/50 to-card',
};

export const usageBadgeFills: Record<StatusTone, string> = {
  success: 'bg-success text-white',
  warning: 'bg-warning text-black',
  danger: 'bg-destructive text-white',
  info: 'bg-info text-white',
  primary: 'bg-primary text-primary-foreground',
  neutral: 'bg-muted text-foreground',
  muted: 'bg-muted text-foreground',
};
