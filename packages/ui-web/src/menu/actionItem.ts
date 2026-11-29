import type { ReactNode } from 'react';
import type { ActionTone } from '@mungini/theme/tones';

export type ActionItem = {
  key: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  destructive?: boolean;
  tone?: ActionTone;
  disabled?: boolean;
  separatorBefore?: boolean;
};
