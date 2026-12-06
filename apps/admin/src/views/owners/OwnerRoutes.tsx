import { Route, Routes } from 'react-router-dom';
import OwnerDetailView from './OwnerDetailView';
import OwnersView from './OwnersView';

export default function OwnerRoutes() {
  return <Routes><Route index element={<OwnersView />} /><Route path=":ownerId" element={<OwnerDetailView />} /></Routes>;
}
