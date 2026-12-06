import { Route, Routes } from 'react-router-dom';
import UserDetailView from './UserDetailView';
import UsersView from './UsersView';

export default function UserRoutes() {
  return <Routes><Route index element={<UsersView />} /><Route path=":userId" element={<UserDetailView />} /></Routes>;
}
