import { Trash2 } from 'lucide-react';
import { Button, StatusDot, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { AssistantHistoryView } from '@/hooks/assistant/useAssistantHistory';

type Props = { item: AssistantHistoryView['items'][number]; view: AssistantHistoryView; index: number };

export default function HistoryCard({ item, view, index }: Props) {
  return (
    <li className="group relative flex animate-rise flex-col rounded-xl border border-border bg-card transition-colors duration-200 ease-in-out hover:bg-muted/50" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
      <button type="button" onClick={() => view.open(item.id)} className="flex min-h-[88px] flex-col gap-2 rounded-xl p-3 pr-10 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className={cn('line-clamp-2 break-words text-body font-medium', textTones.identity)}>{item.title}</span>
        <span className="mt-auto flex items-center justify-between gap-2">
          <StatusDot tone={item.tone} label={item.status} className="text-label" />
          <span className="text-label tabular-nums text-muted-foreground">{item.updated}</span>
        </span>
      </button>
      {!item.busy ? <Button variant="ghostDanger" size="icon" className="absolute right-1 top-1 size-7" icon={<Trash2 />} aria-label={view.labels.forget} title={view.labels.forget} onClick={() => view.askForget(item.task)} /> : null}
    </li>
  );
}
