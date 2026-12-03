import { Heart, House, Mail, Ticket, User, type LucideIcon } from '@mungini/ui-native';

export const shellTabs = [
  { value: 'home', label: 'tabs.home', icon: House },
  { value: 'trips', label: 'tabs.trips', icon: Ticket },
  { value: 'saved', label: 'tabs.saved', icon: Heart },
  { value: 'messages', label: 'tabs.messages', icon: Mail },
  { value: 'account', label: 'tabs.account', icon: User },
] as const satisfies readonly { value: string; label: string; icon: LucideIcon }[];

export type BarTab = (typeof shellTabs)[number]['value'];

export type ShellTab = BarTab | 'notifications';
