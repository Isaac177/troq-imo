import type { NotificationPreference, PreferenceGroup } from './types';

export const MASTER_KEY = '*';

export const groupId = (eventKey: string): string => eventKey.split('.')[0] ?? eventKey;

export const labelKey = (eventKey: string): string => eventKey.replaceAll('.', '_');

export const splitPreferences = (items: NotificationPreference[]) => {
  const master = items.find((item) => item.eventKey === MASTER_KEY) ?? { eventKey: MASTER_KEY, inApp: true, push: true, email: true };
  const events = items.filter((item) => item.eventKey !== MASTER_KEY);
  return { master, events };
};

export const groupPreferences = (events: NotificationPreference[], only?: (eventKey: string) => boolean): PreferenceGroup[] => {
  const groups = new Map<string, NotificationPreference[]>();
  for (const item of events) {
    if (only && !only(item.eventKey)) continue;
    const id = groupId(item.eventKey);
    groups.set(id, [...(groups.get(id) ?? []), item]);
  }
  return [...groups.entries()].map(([id, items]) => ({ id, items }));
};
