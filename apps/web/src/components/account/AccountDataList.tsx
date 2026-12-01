'use client';

import { BadgeCheck, CircleAlert } from 'lucide-react';
import { Section, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useAccountRows } from '@/hooks/account/useAccountRows';
import type { AccountData } from '@/types/account/account';

export default function AccountDataList({ account }: { account: AccountData | null }) {
  const view = useAccountRows(account);

  return (
    <Section title={view.title} description={view.hint}>
      <dl className="divide-y divide-border">
        {view.rows.map((row) => (
          <div key={row.key} className="flex flex-col gap-0.5 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <dt className="text-label text-muted-foreground md:text-body">{row.label}</dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-x-2 text-body font-medium sm:justify-end">
              <span className="break-all tabular-nums">{row.value}</span>
              {row.state ? (
                <span className={cn('flex items-center gap-1 text-label font-medium', row.state === 'verified' ? textTones.positive : textTones.attention)}>
                  {row.state === 'verified' ? <BadgeCheck className="size-3.5" aria-hidden="true" /> : <CircleAlert className="size-3.5" aria-hidden="true" />}
                  {row.stateLabel}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
