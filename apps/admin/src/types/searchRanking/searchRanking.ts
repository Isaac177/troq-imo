import type { components } from '@mungini/api';

export type RankingSetting = components['schemas']['RankingSettingView'];

export type RequestResult<T> = { data: T | null; error: string | null };

export const RANKING_GROUPS = ['weights', 'promotion', 'quality'] as const;

export const RANKING_ERROR_CODES = ['FORBIDDEN', 'PERMISSION_MISSING', 'RANKING_SETTING_UNKNOWN', 'RANKING_SETTING_INVALID', 'MALFORMED_REQUEST'] as const;
