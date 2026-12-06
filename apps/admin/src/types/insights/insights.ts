export type InsightsResult<T> = { data: T | null; error: string | null };

export type DailyPoint = { day: string; events: number; devices: number; sessions: number };

export type KeyCount = { key: string; devices?: number; events?: number; views?: number; searches?: number; zeroResults?: number };

export type VisitorsData = {
  totals: {
    events: number;
    activeDevices: number;
    sessions: number;
    screenViews: number;
    newDevices: number;
    totalDevices: number;
    linkedDevices: number;
    avgSessionSeconds: number;
  };
  daily: DailyPoint[];
  platforms: KeyCount[];
  deviceKinds: KeyCount[];
  locales: KeyCount[];
  versions: KeyCount[];
  topScreens: KeyCount[];
};

export type LiveEvent = {
  id: number;
  kind: string;
  screen: string | null;
  targetType: string | null;
  targetId: string | null;
  query: string | null;
  occurredAt: string;
  deviceId: string;
  platform: string;
  userId: string | null;
  userName: string | null;
};

export type LiveData = {
  activeSessions: number;
  activeDevices: number;
  eventsLastHour: number;
  minutes: { minute: string; events: number }[];
  activeScreens: KeyCount[];
  recent: LiveEvent[];
};

export type SessionRow = {
  id: string;
  deviceId: string;
  platform: string;
  startedAt: string;
  lastEventAt: string;
  eventCount: number;
  screenCount: number;
  durationSeconds: number;
  active: boolean;
  deviceKind: string | null;
  locale: string | null;
  appVersion: string | null;
  userId: string | null;
  userName: string | null;
  lastScreen: string | null;
};

export type SessionsPage = { items: SessionRow[]; total: number; page: number; pageSize: number };

export type SearchData = {
  totals: { searches: number; devices: number; distinctTerms: number; zeroResults: number };
  terms: KeyCount[];
  zeroResultTerms: KeyCount[];
  daily: { day: string; searches: number }[];
  archivedTerms: KeyCount[];
};

export type ListingStat = { id: string; title: string; recordNumber: string; favourites?: number; views?: number; devices?: number };

export type FavouritesData = {
  totals: { favourites: number; devices: number; listings: number; addedInWindow: number; removedInWindow: number; views: number };
  topListings: ListingStat[];
  topViewed: ListingStat[];
  topUsers: { userId: string; name: string | null; favourites: number }[];
  daily: { day: string; added: number }[];
};

export type Retention = { days: number; rolledUpThrough: string | null };

export type Maintenance = { daysRolledUp: number; eventsPruned: number };
