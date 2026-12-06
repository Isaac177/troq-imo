export type GuestRecord = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  status: string;
  language: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  deletedAt: string | null;
  lastSeenAt: string | null;
  firstBookingAt: string | null;
  lastBookingAt: string | null;
  figures: {
    reservations: number;
    activeReservations: number;
    cancelled: number;
    lifetimeSpend: number;
    reviews: number;
    cases: number;
    favourites: number;
    views: number;
    reportsFiled: number;
    devices: number;
  };
};
