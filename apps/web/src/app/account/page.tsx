import { Suspense } from 'react';
import AccountView from '@/views/account/AccountView';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AccountView />
    </Suspense>
  );
}
