import { Route, Routes } from 'react-router-dom';
import CreditAccountDetailView from './CreditAccountDetailView';
import CreditsView from './CreditsView';

export default function CreditRoutes() {
  return <Routes><Route index element={<CreditsView />} /><Route path="owners/:ownerId" element={<CreditAccountDetailView />} /></Routes>;
}
