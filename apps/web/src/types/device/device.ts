export type DevicePlatform = 'web' | 'android' | 'ios';

export type DeviceState = {
  deviceId: string | null;
  favorites: ReadonlySet<string>;
  toggleFavorite: (offerId: string) => Promise<void>;
};
