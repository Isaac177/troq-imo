import { Building2, Search } from 'lucide-react';
import { Button, Checkbox, Input, Popover, Skeleton, cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useComposerProperties } from '@/hooks/assistant/useComposerProperties';
import type { AssistantComposerView } from '@/hooks/assistant/useAssistantComposer';

type Props = { view: AssistantComposerView };

export default function ComposerBatch({ view }: Props) {
  const batch = useComposerProperties(view);
  if (view.answering) return null;
  return (
    <Popover
      open={batch.open}
      onOpenChange={batch.setOpen}
      className="w-80"
      trigger={
        <Button variant={batch.count > 0 ? 'outline' : 'ghost'} size={batch.count > 0 ? 'default' : 'icon'} icon={<Building2 />} aria-label={batch.labels.title} title={batch.labels.title}>
          {batch.count > 0 ? <span className={cn('tabular-nums', textTones.count)}><Num value={batch.count} /></span> : null}
        </Button>
      }
    >
      <div className="flex flex-col gap-2">
        <p className="text-body font-semibold text-foreground">{batch.labels.title}</p>
        <p className="text-label text-muted-foreground">{batch.labels.hint}</p>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" aria-hidden="true" />
          <Input value={batch.search} onChange={(event) => batch.setSearch(event.target.value)} placeholder={batch.labels.search} aria-label={batch.labels.search} className="pl-8" />
        </div>
        <ul className="flex max-h-56 flex-col overflow-y-auto">
          {batch.loading ? <li className="py-1"><Skeleton shape="block" className="h-8" /></li> : null}
          {!batch.loading && batch.items.length === 0 ? <li className="py-2 text-label text-muted-foreground">{batch.labels.empty}</li> : null}
          {batch.items.map((item) => (
            <li key={item.id} className="py-0.5">
              <Checkbox checked={batch.selected.includes(item.id)} onCheckedChange={() => batch.toggle(item.id)} label={item.name} disabled={batch.atLimit && !batch.selected.includes(item.id)} />
            </li>
          ))}
        </ul>
        {batch.count > 0 ? (
          <div className="flex items-center justify-between gap-2">
            <span className={cn('text-label tabular-nums', textTones.count)}><Num value={batch.count} /> {batch.labels.selected}</span>
            <Button variant="ghostDanger" size="sm" onClick={batch.clear}>{batch.labels.clear}</Button>
          </div>
        ) : null}
      </div>
    </Popover>
  );
}
