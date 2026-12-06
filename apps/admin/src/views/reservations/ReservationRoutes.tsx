import { Route, Routes } from 'react-router-dom';
import ReservationDetailView from './ReservationDetailView';
import ReservationsView from './ReservationsView';

export default function ReservationRoutes() {
  return <Routes><Route index element={<ReservationsView />} /><Route path=":reservationId" element={<ReservationDetailView />} /></Routes>;
}
