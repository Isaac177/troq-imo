import { Route, Routes } from 'react-router-dom';
import PropertiesView from './PropertiesView';
import PropertyDetailView from './PropertyDetailView';

export default function PropertyRoutes() {
  return <Routes><Route index element={<PropertiesView />} /><Route path=":propertyId" element={<PropertyDetailView />} /></Routes>;
}
