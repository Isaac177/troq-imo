'use client';

import { usePostView } from '@/hooks/posts/usePostView';

type Props = { offerId: string };

export default function PostView({ offerId }: Props) {
  usePostView(offerId);
  return null;
}
