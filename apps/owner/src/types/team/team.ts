export type PropertyGrantView = {
  userId: string;
  propertyId: string;
  permission: string;
};

export type AgreementView = {
  id: string;
  agreementCode: string;
  version: number;
  status: string;
  titleEn: string;
  titleFr: string;
  bodyEn: string;
  bodyFr: string;
  publishedAt?: string | null;
  updatedAt: string;
};

export type OwnerAgreementView = {
  current: AgreementView | null;
  accepted: boolean;
  acceptedAt?: string | null;
};

export type TransferView = {
  id: string;
  ownerId: string;
  fromUserId: string;
  fromName?: string | null;
  toUserId: string;
  toName?: string | null;
  status: string;
  requestedAt: string;
  expiresAt: string;
  resolvedAt?: string | null;
};

export type CityView = {
  code: string;
  name: string;
  timezone: string;
};

export type PermissionLabels = Record<string, string>;

export type GrantPermission = {
  name: string;
  label: string;
};

export type GrantRow = {
  propertyId: string;
  propertyName: string;
  permissions: GrantPermission[];
};
