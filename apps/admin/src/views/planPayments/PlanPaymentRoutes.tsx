import { Route, Routes } from 'react-router-dom';
import PlanPaymentDetailView from './PlanPaymentDetailView';
import PlanPaymentsView from './PlanPaymentsView';

export default function PlanPaymentRoutes() {
  return <Routes><Route index element={<PlanPaymentsView />} /><Route path=":paymentId" element={<PlanPaymentDetailView />} /></Routes>;
}
