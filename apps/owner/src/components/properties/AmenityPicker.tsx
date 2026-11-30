import { cn, Checkbox, Input, Num } from '@mungini/ui-web';
import { Check, Search, X } from 'lucide-react';
import type { useAmenities } from '@/hooks/properties/useAmenities';
import { amenityIcon } from '@/utils/amenities/amenityIcons';

type Props = { view: ReturnType<typeof useAmenities>; value: string[] };

export default function AmenityPicker({ view, value }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body font-semibold text-foreground">{view.labels.title}</p>
        <div className="flex items-center gap-2">
          <p className="text-label text-muted-foreground"><Num value={view.selected} /> {view.labels.selected}</p>
          {view.selected > 0 ? (
            <button type="button" onClick={view.clear} className="inline-flex items-center gap-1 text-label text-tone-problem">
              <X className="size-3" aria-hidden="true" />{view.labels.clear}
            </button>
          ) : null}
        </div>
      </div>
      {view.showSearch ? (
        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} className="pl-8" />
        </div>
      ) : null}
      {view.loading ? <p className="text-label text-muted-foreground">...</p> : null}
      {view.grouped.map((group) => (
        <div key={group.code} className="flex flex-col gap-2">
          <h3 className="text-label font-medium text-foreground">{group.name}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {group.items.map((item) => {
              const Icon = amenityIcon(item.icon);
              const checked = value.includes(item.code);
              return (
                <button
                  key={item.code}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  title={item.name}
                  onClick={() => view.toggle(item.code)}
                  className={cn(
                    'flex min-h-9 items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-label transition-colors duration-200 ease-in-out',
                    checked ? 'border-primary bg-primary/5 text-foreground' : 'border-border bg-background text-muted-foreground hover:bg-muted',
                  )}
                >
                  <span className={cn('flex size-4 shrink-0 items-center justify-center rounded-[4px] border', checked ? 'border-primary bg-primary text-primary-foreground' : 'border-input')} aria-hidden="true">
                    {checked ? <Check className="size-3" aria-hidden="true" /> : null}
                  </span>
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {view.inactive.length > 0 ? (
        <div className="flex flex-col gap-1">
          <p className="text-label text-muted-foreground">{view.labels.inactive}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {view.inactive.map((code) => (
              <Checkbox key={code} checked onCheckedChange={() => view.toggle(code)} label={view.items.find((item) => item.code === code)?.name ?? code} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
