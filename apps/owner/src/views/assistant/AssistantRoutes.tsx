import { Route, Routes } from 'react-router-dom';
import AssistantTaskView from './AssistantTaskView';
import AssistantView from './AssistantView';

export default function AssistantRoutes() {
  return <Routes><Route index element={<AssistantView />} /><Route path="tasks/:taskId" element={<AssistantTaskView />} /></Routes>;
}
