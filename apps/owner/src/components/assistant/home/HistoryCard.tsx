import { Trash2 } from 'lucide-react';
import { Button, StatusDot, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { AssistantHistoryView } from '@/hooks/assistant/useAssistantHistory';

type Props = { item: AssistantHistoryView['items'][number]; view: AssistantHistoryView; index: number };

export default function HistoryCard({ item, view, index }: Props) {
  return (
    <li className="group flex animate-rise rounded-lg items-center gap-1 pr-1 transition-colors duration-200 ease-in-out hover:bg-muted/50" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
      <button type="button" onClick={() => view.open(item.id)} className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className={cn('truncate text-body font-medium', textTones.identity)}>{item.title}</span>
        <span className="flex min-w-0 items-center gap-3 text-label text-muted-foreground">
          <StatusDot tone={item.tone} label={item.status} className="min-w-0 truncate text-label" />
          <span className="shrink-0 tabular-nums">{item.updated}</span>
        </span>
      </button>
      {!item.busy ? <Button variant="ghostDanger" size="icon" icon={<Trash2 />} aria-label={view.labels.forget} title={view.labels.forget} onClick={() => view.askForget(item.task)} /> : null}
    </li>
  );
}
