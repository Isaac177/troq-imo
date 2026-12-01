import type { components } from '@mungini/api';

export type AnalyticsData = components['schemas']['AnalyticsView'];
export type AnalyticsTotals = components['schemas']['AnalyticsTotals'];
export type AnalyticsDay = components['schemas']['AnalyticsDay'];
export type AnalyticsBucket = components['schemas']['AnalyticsBucket'];
export type AnalyticsPost = components['schemas']['AnalyticsPost'];
export type AnalyticsOwner = components['schemas']['AnalyticsOwner'];
export type AnalyticsProperty = components['schemas']['AnalyticsProperty'];
export type AnalyticsTip = components['schemas']['AnalyticsTip'];

export type AnalyticsRange = 7 | 14 | 30 | 90;

export type BarItem = { key: string; label: string; value: number; share: number; display: string; hint?: string };
export type ColumnItem = { key: string; label: string; value: number; display: string; active: boolean };
export type KpiItem = { key: string; label: string; value: string; delta: string; tone: 'up' | 'down' | 'flat'; direction: 'up' | 'down' | 'flat' };
export type TipItem = { code: string; tone: string; text: string };
