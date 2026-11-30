import { Route, Routes } from 'react-router-dom';
import AssistantChatsView from './AssistantChatsView';
import AssistantTaskView from './AssistantTaskView';
import AssistantView from './AssistantView';

export default function AssistantRoutes() {
  return <Routes><Route index element={<AssistantView />} /><Route path="chats" element={<AssistantChatsView />} />
<Route path="tasks/:taskId" element={<AssistantTaskView />} /></Routes>;
}
