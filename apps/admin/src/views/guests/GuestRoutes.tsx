import { Route, Routes } from 'react-router-dom';
import GuestDetailView from './GuestDetailView';
import GuestsView from './GuestsView';

export default function GuestRoutes() {
  return <Routes><Route index element={<GuestsView />} /><Route path=":userId" element={<GuestDetailView />} /></Routes>;
}
