import { Route, Routes } from 'react-router-dom';
import PropertiesView from './PropertiesView';
import PropertyActivityView from './PropertyActivityView';
import PropertyDetailView from './PropertyDetailView';
import PropertyEditView from './PropertyEditView';
import PropertyMediaView from './PropertyMediaView';
import PropertyCreateView from './PropertyCreateView';
import PostCreateView from '@/views/posts/PostCreateView';

export default function PropertyRoutes() {
  return <Routes><Route index element={<PropertiesView />} /><Route path="new" element={<PropertyCreateView />} /><Route path=":propertyId" element={<PropertyDetailView />} /><Route path=":propertyId/edit" element={<PropertyEditView />} /><Route path=":propertyId/posts/new" element={<PostCreateView />} /><Route path=":propertyId/activity" element={<PropertyActivityView />} /><Route path=":propertyId/media" element={<PropertyMediaView />} /></Routes>;
}
