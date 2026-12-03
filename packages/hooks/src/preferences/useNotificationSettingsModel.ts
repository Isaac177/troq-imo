import { useMemo } from 'react';
import { labelKey } from './groupPreferences';
import type { NotificationChannel, NotificationPreference, NotificationPreferenceApi } from './types';
import { useNotificationPreferences } from './useNotificationPreferences';

type Options = {
  api: NotificationPreferenceApi;
  translate: (key: string) => string;
  enabled?: boolean;
  only?: (eventKey: string) => boolean;
  withMaster?: boolean;
};

export type SettingsRow = {
  preference: NotificationPreference;
  label: string;
  masked: Record<NotificationChannel, boolean>;
};

export type SettingsGroup = { id: string; title: string; rows: SettingsRow[] };

const CHANNELS: NotificationChannel[] = ['inApp', 'push', 'email'];

export const useNotificationSettingsModel = ({ api, translate, enabled, only, withMaster = true }: Options) => {
  const state = useNotificationPreferences({ api, enabled, only });
  const { master } = state;

  const groups = useMemo<SettingsGroup[]>(() => state.groups.map((group) => ({
    id: group.id,
    title: translate(`groups.${group.id}`),
    rows: group.items.map((preference) => ({
      preference,
      label: translate(`events.${labelKey(preference.eventKey)}`),
      masked: { inApp: !master.inApp, push: !master.push, email: !master.email },
    })),
  })), [state.groups, master, translate]);

  const labels = useMemo(() => ({
    title: translate('title'),
    hint: translate('hint'),
    masterTitle: translate('masterTitle'),
    masterHint: translate('masterHint'),
    channelOff: translate('channelOff'),
    saved: translate('saved'),
    error: translate('error'),
    saveError: translate('saveError'),
    loading: translate('loading'),
    retry: translate('retry'),
    empty: translate('empty'),
    channels: Object.fromEntries(CHANNELS.map((channel) => [channel, translate(`channels.${channel}`)])) as Record<NotificationChannel, string>,
  }), [translate]);

  return {
    status: state.status,
    master: withMaster ? master : null,
    groups,
    labels,
    savingKey: state.savingKey,
    saved: state.saved,
    saveFailed: state.saveFailed,
    toggle: state.toggle,
    retry: state.retry,
  };
};
