import { Route, Routes } from 'react-router-dom';
import SellerTrustView from './SellerTrustView';
import TrustDetailView from './TrustDetailView';

export default function TrustRoutes() {
  return <Routes><Route index element={<SellerTrustView />} /><Route path=":ownerId" element={<TrustDetailView />} /></Routes>;
}
