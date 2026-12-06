import { Route, Routes } from 'react-router-dom';
import ChatReportDetailView from './ChatReportDetailView';
import ChatReportsView from './ChatReportsView';

export default function ChatReportRoutes() {
  return <Routes><Route index element={<ChatReportsView />} /><Route path=":reportId" element={<ChatReportDetailView />} /></Routes>;
}
