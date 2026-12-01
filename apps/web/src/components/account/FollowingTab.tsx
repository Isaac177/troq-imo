'use client';

import Link from 'next/link';
import { BadgeCheck, BellOff, Building2, UserRound, Users } from 'lucide-react';
import { Button, EmptyState, Num, Pagination, Section, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useFollowing } from '@/hooks/account/useFollowing';

export default function FollowingTab({ refresh }: { refresh: () => Promise<void> }) {
  const view = useFollowing(refresh);

  return (
    <Section title={view.labels.title} description={view.labels.hint}>
      {view.error ? (
        <div role="alert" className="flex items-center gap-3 text-body">
          <span>{view.labels.error}</span>
          <Button size="sm" variant="outline" onClick={view.retry}>{view.labels.retry}</Button>
        </div>
      ) : null}
      {!view.loading && !view.error && view.rows.length === 0 ? <EmptyState icon={<Users />} title={view.labels.empty} /> : null}
      <ul className={cn('divide-y divide-border transition-opacity duration-200 ease-in-out', view.loading && 'opacity-60')}>
        {view.rows.map((row) => (
          <li key={row.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <Link href={row.href} className="flex min-w-0 flex-1 items-center gap-3 rounded-card transition-colors duration-200 ease-in-out hover:text-primary">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent">
                {row.business ? <Building2 className="size-5" aria-hidden="true" /> : <UserRound className="size-5" aria-hidden="true" />}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-body font-semibold">{row.name}</span>
                <span className="flex flex-wrap items-center gap-x-3 text-label text-muted-foreground">
                  <span>{row.kind}</span>
                  {row.verified ? (
                    <span className={cn('flex items-center gap-1 font-medium', textTones.positive)}>
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      {view.labels.verified}
                    </span>
                  ) : null}
                  <span><Num value={row.live} /> {view.labels.posts}</span>
                  <span className="hidden sm:inline"><Num value={row.followers} /> {view.labels.followers}</span>
                </span>
              </span>
            </Link>
            <Button
              variant="outlineDanger"
              size="sm"
              collapseLabel
              icon={<BellOff />}
              aria-label={view.labels.unfollow}
              title={view.labels.unfollow}
              loading={view.busyId === row.id}
              onClick={() => void view.unfollow(row.id)}
            >
              {view.labels.unfollow}
            </Button>
          </li>
        ))}
      </ul>
      {view.total > view.pageSize ? <Pagination page={view.page} pageSize={view.pageSize} total={view.total} onPageChange={view.setPage} disabled={view.loading} /> : null}
    </Section>
  );
}
