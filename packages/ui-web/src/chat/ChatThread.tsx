import { Button } from '../button/Button';
import { EmptyState } from '../display/EmptyState';
import { Skeleton } from '../display/Skeleton';
import { ChatBubble } from './ChatBubble';
import { ChatComposer } from './ChatComposer';
import type { ChatBubbleModel, ChatThreadLabels } from './chatTypes';
import { useStickToBottom } from './useStickToBottom';

type Props = {
  bubbles: ChatBubbleModel[];
  labels: ChatThreadLabels;
  loading: boolean;
  sending: boolean;
  closed: boolean;
  error: string | null;
  hasEarlier: boolean;
  onEarlier: () => void;
  onRetry: () => void;
  onSend: (body: string) => Promise<boolean>;
};

export const ChatThread = ({ bubbles, labels, loading, sending, closed, error, hasEarlier, onEarlier, onRetry, onSend }: Props) => {
  const stick = useStickToBottom(bubbles.at(-1)?.id ?? bubbles.length);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div ref={stick.container} onScroll={stick.onScroll} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1" aria-live="polite">
        {hasEarlier ? (
          <Button variant="ghost" size="sm" className="self-center" onClick={onEarlier}>
            {labels.earlier}
          </Button>
        ) : null}
        {loading && bubbles.length === 0 ? <Skeleton shape="line" /> : null}
        {!loading && !error && bubbles.length === 0 ? <EmptyState title={labels.empty} /> : null}
        {bubbles.map((bubble) => (
          <ChatBubble key={bubble.id} model={bubble} />
        ))}
      </div>
      {error ? (
        <div role="alert" className="flex items-center gap-2 text-label text-destructive">
          <span>{labels.error}</span>
          <Button variant="ghost" size="sm" onClick={onRetry}>
            {labels.retry}
          </Button>
        </div>
      ) : null}
      {closed ? (
        <p className="text-center text-label text-muted-foreground">{labels.closed}</p>
      ) : (
        <ChatComposer onSend={onSend} sending={sending} placeholder={labels.placeholder} sendLabel={labels.send} />
      )}
    </div>
  );
};
