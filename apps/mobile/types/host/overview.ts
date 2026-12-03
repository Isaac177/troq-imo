import type { components } from '@mungini/api';

export type HostAnalytics = components['schemas']['AnalyticsView'];

export type HostStatusCount = { status: string; total: number };
