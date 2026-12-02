import { amenityIcon } from '@/utils/amenities/amenityIcons';
import type { PostContentView } from '@/hooks/posts/usePostContent';

type Props = { view: PostContentView };

export default function PostFacts({ view }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-body font-semibold text-foreground">{view.labels.details}</p>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {view.category ? (
          <div className="col-span-2 flex flex-col gap-0.5 md:col-span-3">
            <dt className="text-label text-muted-foreground">{view.labels.category}</dt>
            <dd className="text-body text-foreground">{view.category}</dd>
          </div>
        ) : null}
        {view.facts.map((fact) => (
          <div key={fact.key} className="flex flex-col gap-0.5">
            <dt className="text-label text-muted-foreground">{fact.label}</dt>
            <dd className="text-body tabular-nums text-foreground">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {view.lists.map((list) => (
        <div key={list.key} className="flex flex-col gap-2">
          <p className="text-body font-semibold text-foreground">{list.label}</p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {list.items.map((item) => {
              const Icon = amenityIcon(item.icon ?? '');
              return (
                <li key={item.code} className="flex min-w-0 items-center gap-2 rounded-lg bg-muted px-2.5 py-2 text-body text-foreground">
                  <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {view.place.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-body font-semibold text-foreground">{view.labels.location}</p>
          <dl className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {view.place.map((line) => (
              <div key={line.label} className="flex flex-col gap-0.5">
                <dt className="text-label text-muted-foreground">{line.label}</dt>
                <dd className="text-body text-foreground">{line.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </div>
  );
}
