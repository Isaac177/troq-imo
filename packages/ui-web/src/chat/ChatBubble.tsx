import { Avatar } from '../display/Avatar';
import { cn } from '../lib/cn';
import type { ChatBubbleModel } from './chatTypes';

export const ChatBubble = ({ model }: { model: ChatBubbleModel }) => {
  if (model.system) {
    return <p className="mx-auto max-w-[80%] py-1 text-center text-label text-muted-foreground">{model.body}</p>;
  }
  return (
    <div className={cn('flex w-full items-end gap-2', model.mine ? 'flex-row-reverse' : 'flex-row')}>
      <Avatar name={model.name || '?'} src={model.avatarUrl} support={model.support} size="sm" className="mb-5 shrink-0" />
      <div className={cn('flex min-w-0 flex-1 flex-col gap-0.5', model.mine ? 'items-end' : 'items-start')}>
      {model.name && !model.mine ? <span className="px-1 text-micro text-muted-foreground">{model.name}</span> : null}
      <div
        className={cn(
          'flex max-w-[85%] flex-col gap-1.5 overflow-hidden rounded-2xl px-3 py-2 md:max-w-[70%]',
          model.mine ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-muted text-foreground',
        )}
      >
        {model.imageUrl ? (
          <a href={model.imageUrl} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg">
            <img src={model.imageUrl} alt="" loading="lazy" className="max-h-64 w-full object-cover" />
          </a>
        ) : null}
        {model.body ? <p className="whitespace-pre-wrap break-words text-body">{model.body}</p> : null}
      </div>
      <span className="px-1 text-micro tabular-nums text-muted-foreground">{model.time}</span>
      </div>
    </div>
  );
};
