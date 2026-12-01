export type AnalyticsScope =
  | { kind: 'owner'; ownerId: string }
  | { kind: 'property'; propertyId: string }
  | { kind: 'offer'; offerId: string }
  | { kind: 'platform' };

export type Choice = { id: string; nameEn: string; nameFr: string };

export type AnalyticsLoaders = {
  owners?: () => Promise<Choice[]>;
  properties?: (ownerId: string) => Promise<Choice[]>;
};
