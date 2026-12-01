import { Route, Routes } from 'react-router-dom';
import PostDetailView from './PostDetailView';
import PostsView from './PostsView';

export default function PostRoutes() {
  return <Routes><Route index element={<PostsView />} /><Route path=":postId" element={<PostDetailView />} /></Routes>;
}
