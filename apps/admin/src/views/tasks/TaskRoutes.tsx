import { Route, Routes } from 'react-router-dom';
import TaskDetailView from './TaskDetailView';
import TasksView from './TasksView';

export default function TaskRoutes() {
  return <Routes><Route index element={<TasksView />} /><Route path=":taskId" element={<TaskDetailView />} /></Routes>;
}
