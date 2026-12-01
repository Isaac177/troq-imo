'use client';

import { ContactEditor } from '@/components/account/ContactEditor';
import { PasswordEditor } from '@/components/account/PasswordEditor';

export default function SecurityTab() {
  return (
    <div className="flex flex-col gap-4">
      <ContactEditor />
      <PasswordEditor />
    </div>
  );
}
