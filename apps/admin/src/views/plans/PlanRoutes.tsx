import { Route, Routes } from 'react-router-dom';
import PlanDetailView from './PlanDetailView';
import PlansView from './PlansView';

export default function PlanRoutes() {
  return <Routes><Route index element={<PlansView />} /><Route path=":planId" element={<PlanDetailView />} /></Routes>;
}
