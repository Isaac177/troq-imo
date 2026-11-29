import { ImageIcon } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';

type Props = { text: string; files: string[] };

export default function UserMessage({ text, files }: Props) {
  return (
    <div className="flex animate-rise flex-col items-end gap-1.5 pl-8 md:pl-20">
      <div className="max-w-full rounded-2xl bg-muted px-3.5 py-2.5">
        <p className="whitespace-pre-line break-words text-body text-foreground">{text}</p>
      </div>
      {files.length > 0 ? (
        <ul className="flex flex-wrap justify-end gap-1.5">
          {files.map((name, index) => (
            <li key={`${name}-${index}`} className="flex max-w-[180px] items-center gap-1.5 rounded-lg bg-muted px-2 py-0.5">
              <ImageIcon className={cn('size-3.5 shrink-0', textTones.people)} aria-hidden="true" />
              <span className="truncate text-label text-foreground">{name}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
