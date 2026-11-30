import { Coins } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { statusTextTones } from '@mungini/theme/tones';
import CreditBreakdown from '@/components/assistant/composer/CreditBreakdown';
import { useCreditRing } from '@/hooks/assistant/useCreditRing';
import type { AssistantUsageView } from '@/hooks/assistant/useAssistantUsage';

const RADIUS = 15.5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type Props = { view: AssistantUsageView };

export default function CreditRing({ view }: Props) {
  const ring = useCreditRing(view);
  if (!view.ready) return null;
  const offset = CIRCUMFERENCE * (1 - view.remainingPercent / 100);
  return (
    <div ref={ring.ref} className="relative" onPointerEnter={ring.enter} onPointerLeave={ring.leave}>
      <button
        type="button"
        onClick={ring.show}
        aria-expanded={ring.open}
        aria-label={view.cardLabels.title}
        title={view.cardLabels.title}
        className={cn('relative flex size-9 items-center justify-center rounded-full transition-colors duration-200 ease-in-out hover:bg-muted', statusTextTones[view.tone])}
      >
        <svg viewBox="0 0 36 36" className="size-8 -rotate-90" aria-hidden="true">
          <circle cx="18" cy="18" r={RADIUS} fill="none" strokeWidth="3" className="stroke-muted" />
          <circle
            cx="18"
            cy="18"
            r={RADIUS}
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            className="stroke-current transition-[stroke-dashoffset] duration-300 ease-in-out"
          />
        </svg>
        <Coins className="absolute size-3.5" aria-hidden="true" />
      </button>
      {ring.open ? <CreditBreakdown view={view} rows={ring.rows} /> : null}
    </div>
  );
}
