import { useEffect, useMemo, useState } from 'react';
import type { SessionClient } from '@mungini/session';
import { getReservationCounts } from '@/services/reservations/reservations.api';
import type { OperatorReservationCounts, ReservationState, ReservationTabItem } from '@/types/reservations/reservations';

const STATES: ReservationState[] = ['PENDING_PAYMENT', 'REQUESTED', 'CONFIRMED', 'DECLINED', 'CANCELLED', 'EXPIRED', 'CHECKED_IN', 'CHECKED_OUT', 'NO_SHOW'];

const COUNT_KEYS: Record<ReservationState, keyof OperatorReservationCounts> = {
  PENDING_PAYMENT: 'pendingPayment',
  REQUESTED: 'requested',
  CONFIRMED: 'confirmed',
  DECLINED: 'declined',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
  CHECKED_IN: 'checkedIn',
  CHECKED_OUT: 'checkedOut',
  NO_SHOW: 'noShow',
};

type Args = {
  client: SessionClient;
  ownerId: string;
  propertyId: string;
  search: string;
  checkInFrom: string | null;
  checkInTo: string | null;
  refreshToken: number;
  translate: (key: string) => string;
};

export const useReservationStatusCounts = ({ client, ownerId, propertyId, search, checkInFrom, checkInTo, refreshToken, translate }: Args) => {
  const [counts, setCounts] = useState<OperatorReservationCounts | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!ownerId) {
      setCounts(null);
      setFailed(false);
      return;
    }
    let active = true;
    setFailed(false);
    void getReservationCounts(client, { ownerId, propertyId, search, checkInFrom, checkInTo }).then((result) => {
      if (!active) return;
      if (result.error || !result.data) {
        setCounts(null);
        setFailed(true);
        return;
      }
      setCounts(result.data);
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, propertyId, search, checkInFrom, checkInTo, refreshToken]);

  const tabItems = useMemo<ReservationTabItem[]>(() => [
    { value: 'all', label: translate('allStates'), count: counts?.total },
    ...STATES.map((state) => ({ value: state, label: translate(`states.${state}`), count: counts?.[COUNT_KEYS[state]] })),
  ], [counts, translate]);

  return { tabItems, error: failed ? translate('countsError') : null };
};
