import { Route, Routes } from 'react-router-dom';
import CategoriesView from './CategoriesView';
import CategoryDetailView from './CategoryDetailView';

export default function CategoryRoutes() {
  return <Routes><Route index element={<CategoriesView />} /><Route path=":categoryId" element={<CategoryDetailView />} /></Routes>;
}
