'use client';

import { Check, Globe } from 'lucide-react';
import { Button, Popover, cn } from '@mungini/ui-web';
import { useLanguagePicker } from '@/hooks/layout/useLanguagePicker';

type Props = { languages: string[]; change: (language: string) => void };

export default function LanguagePicker({ languages, change }: Props) {
  const view = useLanguagePicker(languages, change);

  return (
    <Popover
      open={view.open}
      onOpenChange={view.setOpen}
      align="end"
      className="w-[180px]"
      trigger={
        <Button variant="ghost" size="sm" icon={<Globe />} aria-label={view.label} title={view.label} className="uppercase">
          {view.current}
        </Button>
      }
    >
      <ul className="flex flex-col gap-0.5">
        {view.options.map((item) => (
          <li key={item.code}>
            <button
              type="button"
              onClick={() => view.choose(item.code)}
              className={cn('flex h-9 w-full items-center justify-between rounded-lg px-2 text-body transition-colors duration-200 ease-in-out hover:bg-muted', item.code === view.current && 'font-semibold')}
            >
              {item.name}
              {item.code === view.current ? <Check className="size-4 text-primary" aria-hidden="true" /> : null}
            </button>
          </li>
        ))}
      </ul>
    </Popover>
  );
}
