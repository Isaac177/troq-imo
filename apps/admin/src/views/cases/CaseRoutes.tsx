import { Route, Routes } from 'react-router-dom';
import CaseDetailView from './CaseDetailView';
import CasesView from './CasesView';

export default function CaseRoutes() {
  return <Routes><Route index element={<CasesView />} /><Route path=":caseId" element={<CaseDetailView />} /></Routes>;
}
