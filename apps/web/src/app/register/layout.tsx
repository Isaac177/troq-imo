import type { ReactNode } from 'react';
import { privateMetadata } from '@/services/seo/privateMetadata.server';

export const generateMetadata = () => privateMetadata('register', '/register');

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
