import type { StatusTone } from '@mungini/theme/tones';

export type SelectOption = {
  value: string;
  label: string;
  tone?: StatusTone;
  disabled?: boolean;
  detail?: string;
  image?: string | null;
  icon?: string | null;
  depth?: number;
  heading?: boolean;
  keywords?: string[];
};
