import { createContext } from 'react';

export type ShellCounts = {
  guestNotifications: number;
  ownerNotifications: number;
  notifications: number;
  messages: number;
  hostMessages: number;
};

export const emptyShellCounts: ShellCounts = { guestNotifications: 0, ownerNotifications: 0, notifications: 0, messages: 0, hostMessages: 0 };

export const ShellCountsContext = createContext<ShellCounts>(emptyShellCounts);
