import type { components } from '@mungini/api';

export type EngagementPayload = components['schemas']['RecordEngagementInput'];
export type EngagementEvent = components['schemas']['EngagementEventInput'];
export type TrafficSource = 'SEARCH' | 'DIRECT' | 'SHARE' | 'SOCIAL' | 'EXTERNAL';
export type DeviceKind = 'MOBILE' | 'TABLET' | 'DESKTOP';
