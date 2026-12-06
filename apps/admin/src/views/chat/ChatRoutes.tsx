import { Route, Routes } from 'react-router-dom';
import ChatView from './ChatView';
import ConversationDetailView from './ConversationDetailView';

export default function ChatRoutes() {
  return <Routes><Route index element={<ChatView />} /><Route path="conversations/:conversationId" element={<ConversationDetailView />} /></Routes>;
}
