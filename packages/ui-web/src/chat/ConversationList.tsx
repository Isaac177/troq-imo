import { Skeleton } from '../display/Skeleton';
import { EmptyState } from '../display/EmptyState';
import { Avatar } from '../display/Avatar';
import { cn } from '../lib/cn';
import { UnreadBadge } from './UnreadBadge';
import type { ChatListItem } from './chatTypes';

type Props = {
  items: ChatListItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  loading: boolean;
  empty: string;
};

export const ConversationList = ({ items, selectedId, onSelect, loading, empty }: Props) => (
  <div className="flex min-h-0 flex-col">
    {loading && items.length === 0 ? <Skeleton shape="line" /> : null}
    {!loading && items.length === 0 ? <EmptyState title={empty} /> : null}
    <ul className="flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onSelect(item.id)}
            aria-current={selectedId === item.id || undefined}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-200 ease-in-out hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              selectedId === item.id && 'bg-muted',
            )}
          >
            <Avatar name={item.title} src={item.avatarUrl} support={item.support} size="lg" className="size-10" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex items-center justify-between gap-2">
              <span className={cn('truncate text-body', item.unread > 0 ? 'font-semibold' : 'font-medium')}>{item.title}</span>
              <span className="shrink-0 text-micro tabular-nums text-muted-foreground">{item.time}</span>
            </span>
            {item.subtitle ? <span className="truncate text-label text-muted-foreground">{item.subtitle}</span> : null}
            <span className="flex items-center justify-between gap-2">
              <span className={cn('truncate text-label', item.unread > 0 ? 'text-foreground' : 'text-muted-foreground')}>{item.preview}</span>
              <span className="flex shrink-0 items-center gap-1">
                {item.badge ? <span className="text-micro text-muted-foreground">{item.badge}</span> : null}
                <UnreadBadge count={item.unread} />
              </span>
            </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  </div>
);
