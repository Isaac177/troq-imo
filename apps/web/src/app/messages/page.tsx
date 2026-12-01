import { Suspense } from 'react';
import MessagesView from '@/views/messages/MessagesView';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <MessagesView />
    </Suspense>
  );
}
