import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, EmptyState, Pagination, Section, Skeleton } from '@mungini/ui-web';
import { usePropertyActivity } from '@/hooks/properties/usePropertyActivity';

export default function PropertyActivityView() {
  const view = usePropertyActivity();
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to={view.propertyHref}><ArrowLeft aria-hidden="true" />{view.labels.back}</Link></Button>
      <Section title={view.labels.title}>
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.loading ? <Skeleton shape="block" /> : null}
        {!view.loading && view.items.length === 0 && !view.error ? <EmptyState title={view.labels.empty} /> : null}
        <ul className="flex flex-col divide-y divide-border">
          {view.items.map((item) => (
            <li key={item.id} className="flex flex-col gap-0.5 py-2">
              <p className={cn(textTones.identity, 'text-body font-medium')}>{view.actionLabel(item.action)}</p>
              <p className="text-label tabular-nums text-muted-foreground">{view.time(item.createdAt)} - {view.actor(item)}</p>
              {item.reason ? <p className="text-label text-muted-foreground">{view.labels.reason}: {item.reason}</p> : null}
            </li>
          ))}
        </ul>
        {view.total > view.pageSize ? <Pagination page={view.page} pageSize={view.pageSize} total={view.total} onPageChange={view.setPage} /> : null}
      </Section>
    </div>
  );
}
