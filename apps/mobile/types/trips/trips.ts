import type { components } from '@mungini/api';

export type Trip = components['schemas']['MyReservationView'];
export type TripCounts = components['schemas']['MyReservationCounts'];
export type TripPage = components['schemas']['MyReservationsPage'];

export type TripTab = 'all' | 'pending' | 'upcoming' | 'active' | 'past' | 'cancelled';

export type TripRowModel = {
  id: string;
  last: boolean;
  number: string;
  name: string;
  unit: string;
  status: string;
  statusColor: string;
  recordNumber: string;
  stay: string;
  dates: string;
  total: string;
  coverUrl: string | null;
  coverLabel: string;
};

export type TripsPaginationModel = import('@/types/pagination/pagination').PaginationModel;
