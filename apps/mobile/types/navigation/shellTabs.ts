export const shellTabs = [
  { value: 'trips', label: 'tabs.trips' },
  { value: 'saved', label: 'tabs.saved' },
  { value: 'notifications', label: 'tabs.notifications' },
  { value: 'account', label: 'tabs.account' },
] as const;

export type ShellTab = (typeof shellTabs)[number]['value'];
