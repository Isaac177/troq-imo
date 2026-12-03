import type { ReactNode } from 'react';
import { MediaUrlProvider } from '@mungini/ui-native';
import { deviceMediaUrl } from '@/utils/media/deviceMediaUrl';

export default function AppMediaUrls({ children }: { children: ReactNode }) {
  return <MediaUrlProvider resolve={deviceMediaUrl}>{children}</MediaUrlProvider>;
}
