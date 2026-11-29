import type { components } from '@mungini/api';

export type UnitTypeImage = { id: string; url: string; altEn: string; altFr: string; isCover: boolean };
export type OwnerReservation = Omit<components['schemas']['OperatorReservationView'], 'unitType'> & {
  unitType?: { id: string; nameEn: string; nameFr: string; images: UnitTypeImage[] } | null;
};
export type ReservationGuest = NonNullable<OwnerReservation['guest']>;
export type ReservationNight = OwnerReservation['nights'][number];
export type ReservationState = 'PENDING_PAYMENT' | 'REQUESTED' | 'CONFIRMED' | 'DECLINED' | 'CANCELLED' | 'EXPIRED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'NO_SHOW';
export type OwnerReservationPage = { items: OwnerReservation[]; total: number; page: number; pageSize: number };
export type PropertyOption = { value: string; label: string };
export type RequestResult<T> = { data: T | null; error: string | null };
export type OperatorReservationCounts = {
  total: number;
  requested: number;
  pendingPayment: number;
  confirmed: number;
  checkedIn: number;
  checkedOut: number;
  cancelled: number;
  noShow: number;
  declined: number;
  expired: number;
};
export type ReservationCountsQuery = {
  ownerId: string;
  propertyId: string;
  search: string;
  checkInFrom: string | null;
  checkInTo: string | null;
};
export type ReservationTabItem = { value: string; label: string; count?: number };
export type ReservationSummaryCard = { key: string; label: string; value: string };
export type ReservationSummaryView = {
  visible: boolean;
  items: ReservationSummaryCard[];
  error: string | null;
};
export type ReservationCreditStripView = {
  visible: boolean;
  balanceLabel: string;
  balance: string;
  rateLabel: string;
  rate: string;
  status: string;
  tone: 'success' | 'warning' | 'danger';
  error: string | null;
};
