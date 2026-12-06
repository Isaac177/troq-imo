import { Route, Routes } from 'react-router-dom';
import AssistantConsumptionView from './AssistantConsumptionView';
import ConsumptionOwnerDetailView from './ConsumptionOwnerDetailView';

export default function AssistantConsumptionRoutes() {
  return <Routes><Route index element={<AssistantConsumptionView />} /><Route path="owners/:ownerId" element={<ConsumptionOwnerDetailView />} /></Routes>;
}
