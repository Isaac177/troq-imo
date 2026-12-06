import { Route, Routes } from 'react-router-dom';
import SettlementDetailView from './SettlementDetailView';
import SettlementsView from './SettlementsView';

export default function SettlementRoutes() {
  return <Routes><Route index element={<SettlementsView />} /><Route path=":settlementId" element={<SettlementDetailView />} /></Routes>;
}
