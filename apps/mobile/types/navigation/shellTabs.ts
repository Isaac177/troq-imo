import { Heart, House, Clock, User, type LucideIcon } from '@mungini/ui-native';

export const shellTabs = [
  { value: 'home', label: 'tabs.home', icon: House },
  { value: 'recent', label: 'tabs.recent', icon: Clock },
  { value: 'saved', label: 'tabs.saved', icon: Heart },
  { value: 'account', label: 'tabs.account', icon: User },
] as const satisfies readonly { value: string; label: string; icon: LucideIcon }[];

export type BarTab = (typeof shellTabs)[number]['value'];

export type ShellTab = BarTab | 'messages' | 'notifications';
