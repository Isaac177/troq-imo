import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '../button/Button';
import { EmptyState } from '../display/EmptyState';
import { Skeleton } from '../display/Skeleton';
import { cn } from '../lib/cn';
import { Popover } from '../overlay/Popover';
import { UnreadBadge } from '../chat/UnreadBadge';
import type { NotificationBellLabels, NotificationBellRow } from './notificationTypes';

type Props = {
  rows: NotificationBellRow[];
  unread: number;
  loading: boolean;
  error: boolean;
  open: boolean;
  labels: NotificationBellLabels;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: string) => void;
  onViewAll: () => void;
  onMarkAll: () => void;
  onRetry: () => void;
};

export const NotificationBell = ({ rows, unread, loading, error, open, labels, onOpenChange, onSelect, onViewAll, onMarkAll, onRetry }: Props) => (
  <Popover
    open={open}
    onOpenChange={onOpenChange}
    align="end"
    className="w-[22rem] p-0"
    trigger={
      <Button variant="ghost" size="icon" className="relative" aria-label={labels.open} title={labels.open}>
        <Bell aria-hidden="true" />
        <UnreadBadge count={unread} className="absolute -right-1 -top-1" />
      </Button>
    }
  >
    <div className="flex items-center justify-between gap-2 px-3 py-2">
      <span className="text-body font-medium">{labels.title}</span>
      <Button variant="ghost" size="sm" disabled={unread === 0} onClick={onMarkAll} icon={<CheckCheck />} collapseLabel aria-label={labels.markAll} title={labels.markAll}>
        {labels.markAll}
      </Button>
    </div>
    <div className="max-h-[min(24rem,60vh)] overflow-y-auto overscroll-contain">
      {loading && rows.length === 0 ? <div className="px-3 pb-3"><Skeleton shape="line" /></div> : null}
      {error && rows.length === 0 ? (
        <div className="flex items-center gap-2 px-3 pb-3 text-label text-destructive" role="alert">
          <span>{labels.loadFailed}</span>
          <Button variant="ghost" size="sm" onClick={onRetry}>{labels.retry}</Button>
        </div>
      ) : null}
      {!loading && !error && rows.length === 0 ? <EmptyState title={labels.empty} /> : null}
      <ul className="flex flex-col">
        {rows.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              onClick={() => onSelect(row.id)}
              className={cn('flex w-full items-start gap-2 px-3 py-2 text-left transition-colors duration-200 ease-in-out hover:bg-muted focus-visible:bg-muted focus-visible:outline-none', !row.read && 'bg-primary/5')}
            >
              <span aria-hidden="true" className={cn('mt-1.5 size-2 shrink-0 rounded-full transition-colors duration-200', row.read ? 'bg-transparent' : 'bg-primary')} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={cn('truncate text-body', row.read ? 'text-foreground' : 'font-medium text-foreground')}>{row.title}</span>
                <span className="line-clamp-2 text-label text-muted-foreground">{row.body}</span>
                <span className="text-micro tabular-nums text-muted-foreground">{row.time}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
    <div className="px-3 py-2">
      <Button variant="ghost" size="sm" className="w-full" onClick={onViewAll}>{labels.viewAll}</Button>
    </div>
  </Popover>
);
