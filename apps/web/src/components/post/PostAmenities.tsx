import { Check, icons } from 'lucide-react';

type Item = { code: string; name: string; icon: string };
type Group = { name: string; items: Item[] };
type Props = { groups: Group[] };

export default function PostAmenities({ groups }: Props) {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
      {groups.map((group) => (
        <div key={group.name} className="flex flex-col gap-2">
          <p className="text-body font-semibold">{group.name}</p>
          <ul className="flex flex-col gap-1.5">
            {group.items.map((item) => {
              const Icon = icons[item.icon as keyof typeof icons] ?? Check;
              return (
                <li key={item.code} className="flex items-center gap-2 text-body">
                  <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  {item.name}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
