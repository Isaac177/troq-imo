export type ActivityKind =
  | 'app_open'
  | 'screen_view'
  | 'listing_view'
  | 'search'
  | 'filter'
  | 'favorite_add'
  | 'favorite_remove'
  | 'contact_reveal'
  | 'share';

export type ActivityTargetType = 'listing' | 'property' | 'owner' | 'category';

export type ActivityEvent = {
  kind: ActivityKind;
  screen?: string;
  targetType?: ActivityTargetType;
  targetId?: string;
  query?: string;
  props?: Record<string, string | number | boolean | null>;
  occurredAt?: string;
};

export type ActivityConfig = {
  client: import('../client').SessionClient;
  deviceId: string;
};
