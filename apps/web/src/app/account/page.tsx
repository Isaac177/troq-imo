import { Suspense } from 'react';
import { servedLanguages } from '@/services/guest/discovery.server';
import AccountView from '@/views/account/AccountView';

export default async function Page() {
  const languages = await servedLanguages();
  return (
    <Suspense fallback={null}>
      <AccountView languages={languages} />
    </Suspense>
  );
}
