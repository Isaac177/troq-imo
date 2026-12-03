export type NotificationChannel = 'inApp' | 'push' | 'email';

export type NotificationPreference = {
  eventKey: string;
  inApp: boolean;
  push: boolean;
  email: boolean;
};

export type NotificationPreferenceApi = {
  list: () => Promise<NotificationPreference[]>;
  save: (preference: NotificationPreference) => Promise<void>;
};

export type PreferenceGroup = {
  id: string;
  items: NotificationPreference[];
};

export type PreferenceStatus = 'loading' | 'ready' | 'error';
