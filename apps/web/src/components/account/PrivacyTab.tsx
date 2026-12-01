'use client';

import { ShieldAlert, TriangleAlert } from 'lucide-react';
import { Button, Section } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import DeleteAccountDialog from '@/components/account/DeleteAccountDialog';
import { useDeleteAccount } from '@/hooks/account/useDeleteAccount';
import type { AccountData } from '@/types/account/account';

export default function PrivacyTab({ account }: { account: AccountData | null }) {
  const view = useDeleteAccount(account);

  return (
    <div className="flex flex-col gap-4">
      <Section title={view.labels.retentionTitle}>
        <p className="flex gap-3 text-body text-muted-foreground">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {view.labels.retention}
        </p>
      </Section>
      <Section title={view.labels.dangerTitle} description={view.labels.dangerHint}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className={`flex items-center gap-2 text-body font-semibold ${textTones.problem}`}>
              <TriangleAlert className="size-4" aria-hidden="true" />
              {view.blocked ? view.labels.blockedTitle : view.labels.deleteTitle}
            </p>
            <p className="mt-1 text-body text-muted-foreground">{view.blocked ? view.labels.blockedHint : view.labels.deleteHint}</p>
          </div>
          <Button variant="outlineDanger" disabled={view.blocked || !account} onClick={() => view.setOpen(true)}>
            {view.labels.deleteAction}
          </Button>
        </div>
      </Section>
      <DeleteAccountDialog view={view} />
    </div>
  );
}
