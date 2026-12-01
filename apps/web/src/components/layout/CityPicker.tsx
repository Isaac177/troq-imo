'use client';

import { Check, ChevronDown, MapPin } from 'lucide-react';
import { Button, Popover, cn } from '@mungini/ui-web';
import { useCityPicker } from '@/hooks/layout/useCityPicker';
import type { CityOption } from '@/types/layout/header';

type Props = { cities: CityOption[]; initialCity: string };

export default function CityPicker({ cities, initialCity }: Props) {
  const view = useCityPicker(cities, initialCity);

  return (
    <Popover
      open={view.open}
      onOpenChange={view.setOpen}
      align="end"
      className="w-[220px]"
      trigger={
        <Button variant="ghost" size="icon" collapseLabel icon={<MapPin />} aria-label={view.label} title={view.label} className="shrink-0 sm:w-auto sm:px-2">
          {view.cityName}
          <ChevronDown className={cn('ml-1 inline size-4 align-middle transition-transform duration-200 ease-in-out', view.open && 'rotate-180')} aria-hidden="true" />
        </Button>
      }
    >
      <ul className="flex flex-col gap-0.5">
        {view.options.map((item) => (
          <li key={item.code}>
            <button
              type="button"
              onClick={() => view.choose(item.code)}
              className={cn('flex h-9 w-full items-center justify-between rounded-lg px-2 text-body transition-colors duration-200 ease-in-out hover:bg-muted', item.code === view.city && 'font-semibold')}
            >
              {item.name}
              {item.code === view.city ? <Check className="size-4 text-primary" aria-hidden="true" /> : null}
            </button>
          </li>
        ))}
      </ul>
    </Popover>
  );
}
