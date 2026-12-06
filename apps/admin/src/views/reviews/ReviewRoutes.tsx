import { Route, Routes } from 'react-router-dom';
import ReviewDetailView from './ReviewDetailView';
import ReviewsView from './ReviewsView';

export default function ReviewRoutes() {
  return <Routes><Route index element={<ReviewsView />} /><Route path=":reviewId" element={<ReviewDetailView />} /></Routes>;
}
