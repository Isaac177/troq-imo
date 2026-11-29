import { Route, Routes } from 'react-router-dom';
import PostCreateView from './PostCreateView';
import PostDetailView from './PostDetailView';
import PostEditView from './PostEditView';
import PostPreviewView from './PostPreviewView';
import PostsView from './PostsView';

export default function PostRoutes() {
  return <Routes><Route index element={<PostsView />} /><Route path="new" element={<PostCreateView />} /><Route path=":postId" element={<PostDetailView />} /><Route path=":postId/edit" element={<PostEditView />} /><Route path=":postId/preview" element={<PostPreviewView />} /></Routes>;
}
