import type { components } from '@mungini/api';

export type ModerationSetting = components['schemas']['SettingView'];

export type RequestResult<T> = { data: T | null; error: string | null };

export type SettingUnit = 'percent' | 'count' | 'days' | 'hours';

export type SettingRule = { key: string; unit: SettingUnit; min: number; max: number };

export type SettingGroup = { id: string; rules: SettingRule[] };

export const SETTING_GROUPS: SettingGroup[] = [
  { id: 'duplicates', rules: [{ key: 'duplicate_title_similarity_pct', unit: 'percent', min: 1, max: 100 }] },
  {
    id: 'prices',
    rules: [
      { key: 'price_min_samples', unit: 'count', min: 1, max: 1000 },
      { key: 'price_low_pct', unit: 'percent', min: 1, max: 99 },
      { key: 'price_high_pct', unit: 'percent', min: 101, max: 10000 },
    ],
  },
  {
    id: 'posting',
    rules: [
      { key: 'daily_post_limit', unit: 'count', min: 1, max: 1000 },
      { key: 'new_account_days', unit: 'days', min: 0, max: 365 },
    ],
  },
  {
    id: 'strikes',
    rules: [
      { key: 'strike_flag_at', unit: 'count', min: 1, max: 20 },
      { key: 'strike_limit_at', unit: 'count', min: 1, max: 20 },
      { key: 'strike_limit_days', unit: 'days', min: 1, max: 365 },
      { key: 'strike_block_at', unit: 'count', min: 1, max: 20 },
      { key: 'strike_block_days', unit: 'days', min: 1, max: 365 },
      { key: 'strike_expiry_days', unit: 'days', min: 1, max: 730 },
    ],
  },
  {
    id: 'response',
    rules: [
      { key: 'response_window_hours', unit: 'hours', min: 1, max: 168 },
      { key: 'response_window_days', unit: 'days', min: 1, max: 365 },
      { key: 'response_min_sample', unit: 'count', min: 1, max: 100 },
    ],
  },
];

export const SETTING_ERROR_CODES = ['FORBIDDEN', 'PERMISSION_MISSING', 'MODERATION_SETTING_INVALID', 'MODERATION_SETTING_NOT_FOUND'] as const;
