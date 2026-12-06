import { Route, Routes } from 'react-router-dom';
import ApplicationDetailView from './ApplicationDetailView';
import ApplicationsView from './ApplicationsView';

export default function ApplicationRoutes() {
  return <Routes><Route index element={<ApplicationsView />} /><Route path=":applicationId" element={<ApplicationDetailView />} /></Routes>;
}
