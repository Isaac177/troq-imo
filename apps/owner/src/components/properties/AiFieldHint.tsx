import { Loader2, Sparkles } from 'lucide-react';
import { cn } from '@mungini/ui-web';

type Props = { text: string; busy?: boolean; onClick: () => void };

export default function AiFieldHint({ text, busy, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-busy={busy}
      className={cn('group inline-flex w-fit items-center gap-1 text-label font-medium transition-opacity duration-200 ease-in-out', busy ? 'cursor-progress' : 'hover:opacity-80')}
    >
      {busy ? (
        <Loader2 className="size-3 shrink-0 animate-spin text-fuchsia-500" aria-hidden="true" />
      ) : (
        <Sparkles className="size-3 shrink-0 text-fuchsia-500 transition-transform duration-200 ease-in-out group-hover:scale-110" aria-hidden="true" />
      )}
      <span className={cn('bg-linear-to-r from-violet-500 via-fuchsia-500 to-orange-500 bg-clip-text text-transparent', busy && 'animate-pulse')}>{text}</span>
    </button>
  );
}
