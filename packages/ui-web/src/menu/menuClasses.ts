import { actionTones, inferActionTone } from '@mungini/theme/tones';
import { cn } from '../lib/cn';
import { menuItemClasses, popupClasses } from '../lib/fieldClasses';
import type { ActionItem } from './actionItem';

export const menuContentClasses = cn(popupClasses, 'min-w-[180px] rounded-card p-1 data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out');

export const menuRowClasses = (item: Pick<ActionItem, 'key' | 'tone' | 'destructive'>): string =>
  cn(menuItemClasses, actionTones[item.tone ?? inferActionTone(item.key, item.destructive)]);

export const menuSeparatorClasses = '-mx-1 my-1 h-px bg-border';
