export type DeviceState = {
  deviceId: string | null;
  favorites: ReadonlySet<string>;
  toggleFavorite: (offerId: string) => Promise<void>;
};

export type DevicePostSource = 'favorites' | 'views';
