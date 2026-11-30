import { Coins } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@mungini/ui-web';
import { statusPillTones, statusTextTones } from '@mungini/theme/tones';
import type { AssistantUsageView } from '@/hooks/assistant/useAssistantUsage';

type Props = { view: AssistantUsageView };

export default function UsageBadge({ view }: Props) {
  if (!view.ready) return null;
  const label = `${view.cardLabels.title}: ${view.remainingExact} ${view.cardLabels.remaining}`;
  return (
    <Link to="/buy-credits" aria-label={label} title={label} className={cn('flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-label font-medium tabular-nums transition-colors duration-300 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', statusPillTones[view.tone], statusTextTones[view.tone])}>
      <Coins className="size-3.5" aria-hidden="true" />
      {view.remaining}
    </Link>
  );
}
