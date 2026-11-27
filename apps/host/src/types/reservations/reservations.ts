import type { components } from '@mungini/api';

export type UnitTypeImage = { id: string; url: string; altEn: string; altFr: string; isCover: boolean };
export type HostReservation = Omit<components['schemas']['OperatorReservationView'], 'unitType'> & {
  unitType?: { id: string; nameEn: string; nameFr: string; images: UnitTypeImage[] } | null;
};
export type ReservationGuest = NonNullable<HostReservation['guest']>;
export type ReservationNight = HostReservation['nights'][number];
export type ReservationState = 'PENDING_PAYMENT' | 'REQUESTED' | 'CONFIRMED' | 'DECLINED' | 'CANCELLED' | 'EXPIRED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'NO_SHOW';
export type HostReservationPage = { items: HostReservation[]; total: number; page: number; pageSize: number };
export type PropertyOption = { value: string; label: string };
export type RequestResult<T> = { data: T | null; error: string | null };
