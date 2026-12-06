import { Route, Routes } from 'react-router-dom';
import AssistantCreditsView from './AssistantCreditsView';
import CreditMovementDetailView from './CreditMovementDetailView';
import CreditPurchaseDetailView from './CreditPurchaseDetailView';

export default function AssistantCreditRoutes() {
  return <Routes><Route index element={<AssistantCreditsView />} /><Route path="purchases/:purchaseId" element={<CreditPurchaseDetailView />} /><Route path="movements/:movementId" element={<CreditMovementDetailView />} /></Routes>;
}
