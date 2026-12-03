import { Building2, Crown, CalendarSync, History, Rocket, Sprout, Zap, useNativeTheme, type LucideIcon } from '@mungini/ui-native';

type PlanCardTheme = { icon: LucideIcon; base: string; tint: string | null; title: string; muted: string; accent: string; pattern: string; featured: boolean };

export const usePlanCardTheme = (code: string): PlanCardTheme => {
  const c = useNativeTheme();
  const plain = { base: c.muted, tint: null, title: c.foreground, muted: c.mutedForeground, featured: false };
  const soft = (tone: string) => ({ base: c.card, tint: tone, title: c.foreground, muted: c.mutedForeground, featured: false });

  switch (code) {
    case 'starter':
      return { ...soft(c.tonePlace), icon: Rocket, accent: c.tonePlace, pattern: c.tonePlace };
    case 'pro':
      return { base: c.primary, tint: null, title: c.primaryForeground, muted: c.primaryForeground, featured: true, icon: Zap, accent: c.primaryForeground, pattern: c.primaryForeground };
    case 'pro_annual':
      return { ...soft(c.success), icon: CalendarSync, accent: c.success, pattern: c.success };
    case 'agency':
      return { ...soft(c.tonePeople), icon: Building2, accent: c.tonePeople, pattern: c.tonePeople };
    case 'business':
      return { base: c.foreground, tint: null, title: c.background, muted: c.background, featured: false, icon: Crown, accent: c.toneAttention, pattern: c.background };
    case 'legacy':
      return { ...plain, icon: History, accent: c.mutedForeground, pattern: c.foreground };
    default:
      return { ...plain, icon: Sprout, accent: c.mutedForeground, pattern: c.foreground };
  }
};
