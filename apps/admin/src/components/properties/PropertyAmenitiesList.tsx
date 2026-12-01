import { amenityIcon } from '@/hooks/amenities/amenityIcons';

type Entry = { code: string; name: string; icon: string };

type Props = { title: string; empty: string; items: Entry[] };

export default function PropertyAmenitiesList({ title, empty, items }: Props) {
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-4">
      <p className="text-body font-semibold text-foreground">{title}</p>
      {items.length === 0 ? <p className="text-label text-muted-foreground">{empty}</p> : null}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = amenityIcon(item.icon);
          return (
            <li key={item.code} className="flex min-w-0 items-center gap-2 rounded-lg bg-muted px-2.5 py-2 text-body text-foreground">
              <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="truncate">{item.name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
