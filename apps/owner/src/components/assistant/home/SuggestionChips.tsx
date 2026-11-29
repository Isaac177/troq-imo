import { Button } from '@mungini/ui-web';

type Props = { items: { key: string; label: string; prompt: string }[]; onPick: (prompt: string) => void };

export default function SuggestionChips({ items, onPick }: Props) {
  return (
    <div className="flex flex-nowrap justify-start gap-2 overflow-x-auto pb-1 md:flex-wrap md:justify-center md:overflow-visible">
      {items.map((item, index) => (
        <Button key={item.key} variant="outline" size="sm" className="animate-rise shrink-0" style={{ animationDelay: `${index * 60}ms` }} onClick={() => onPick(item.prompt)}>{item.label}</Button>
      ))}
    </div>
  );
}
