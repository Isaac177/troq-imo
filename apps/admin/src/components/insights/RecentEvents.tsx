import { formatDateTime } from '@mungini/utils';
import type { LiveEvent } from '@/types/insights/insights';

type Props = { events: LiveEvent[]; timezone: string; t: (key: string) => string };

export default function RecentEvents({ events, timezone, t }: Props) {
  return (
    <ul className="flex flex-col divide-y divide-border">
      {events.map((event) => (
        <li key={event.id} className="flex items-center justify-between gap-3 py-1.5">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-body text-foreground">{t(`kinds.${event.kind}`)}{event.query ? ` · ${event.query}` : ''}</span>
            <span className="truncate text-label text-muted-foreground">{event.userName ?? t('sessions.anonymous')} · {event.screen ?? event.targetId ?? ''}</span>
          </div>
          <span className="shrink-0 text-label tabular-nums text-muted-foreground">{formatDateTime(event.occurredAt, timezone)}</span>
        </li>
      ))}
    </ul>
  );
}
