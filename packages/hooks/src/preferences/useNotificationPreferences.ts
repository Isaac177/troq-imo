import { useCallback, useEffect, useMemo, useState } from 'react';
import { groupPreferences, splitPreferences } from './groupPreferences';
import type { NotificationChannel, NotificationPreference, NotificationPreferenceApi, PreferenceStatus } from './types';

type Options = {
  api: NotificationPreferenceApi;
  enabled?: boolean;
  only?: (eventKey: string) => boolean;
};

export const useNotificationPreferences = ({ api, enabled = true, only }: Options) => {
  const [items, setItems] = useState<NotificationPreference[]>([]);
  const [status, setStatus] = useState<PreferenceStatus>('loading');
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    setStatus('loading');
    api.list().then((result) => {
      if (!active) return;
      setItems(result);
      setStatus('ready');
    }).catch(() => {
      if (active) setStatus('error');
    });
    return () => {
      active = false;
    };
  }, [api, enabled, attempt]);

  const toggle = useCallback(async (preference: NotificationPreference, channel: NotificationChannel, checked: boolean) => {
    const next = { ...preference, [channel]: checked };
    const replace = (value: NotificationPreference) => setItems((current) => {
      const exists = current.some((item) => item.eventKey === value.eventKey);
      return exists ? current.map((item) => (item.eventKey === value.eventKey ? value : item)) : [...current, value];
    });
    replace(next);
    setSavingKey(`${preference.eventKey}.${channel}`);
    setSaved(false);
    setSaveFailed(false);
    try {
      await api.save(next);
      setSaved(true);
    } catch {
      replace(preference);
      setSaveFailed(true);
    } finally {
      setSavingKey(null);
    }
  }, [api]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  const { master, events } = useMemo(() => splitPreferences(items), [items]);
  const groups = useMemo(() => groupPreferences(events, only), [events, only]);

  return { status, master, groups, savingKey, saved, saveFailed, toggle, retry };
};
