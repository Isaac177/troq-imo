import { Input } from '@mungini/ui-web';
import { amenityIcon } from '@/hooks/amenities/amenityIcons';
import { useAmenityIconPicker } from '@/hooks/amenities/useAmenityIconPicker';

type Props = {
  value: string;
  onChange: (icon: string) => void;
  caption: string;
  searchLabel: string;
  emptyLabel: string;
};

export default function AmenityIconPicker({ value, onChange, caption, searchLabel, emptyLabel }: Props) {
  const picker = useAmenityIconPicker();
  return (
    <div className="flex flex-col gap-2">
      <Input type="search" value={picker.query} onChange={(event) => picker.setQuery(event.target.value)} placeholder={searchLabel} aria-label={searchLabel} />
      <div className="grid max-h-52 grid-cols-6 gap-1 overflow-y-auto rounded-lg bg-muted/40 p-2 sm:grid-cols-8">
        {picker.names.map((name) => {
          const Icon = amenityIcon(name);
          const selected = name === value;
          return (
            <button
              key={name}
              type="button"
              title={name}
              aria-label={name}
              aria-pressed={selected}
              onClick={() => onChange(name)}
              className={`flex size-9 items-center justify-center rounded-md transition-colors duration-200 ease-in-out ${selected ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}
            >
              <Icon className="size-4" aria-hidden="true" />
            </button>
          );
        })}
        {picker.names.length === 0 ? <p className="col-span-full py-4 text-center text-body text-muted-foreground">{emptyLabel}</p> : null}
      </div>
      <p className="text-label text-muted-foreground">{caption}</p>
    </div>
  );
}
