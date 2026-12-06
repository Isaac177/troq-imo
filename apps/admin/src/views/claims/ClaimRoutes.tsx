import { Route, Routes } from 'react-router-dom';
import ClaimDetailView from './ClaimDetailView';
import ClaimsView from './ClaimsView';

export default function ClaimRoutes() {
  return <Routes><Route index element={<ClaimsView />} /><Route path=":caseId" element={<ClaimDetailView />} /></Routes>;
}
