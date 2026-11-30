import type { PostContentView } from '@/hooks/posts/usePostContent';

type Props = { view: PostContentView };

export default function PostFacts({ view }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-body font-semibold text-foreground">{view.labels.details}</p>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {view.facts.map((fact) => (
          <div key={fact.key} className="flex flex-col gap-0.5">
            <dt className="text-label text-muted-foreground">{fact.label}</dt>
            <dd className="text-body tabular-nums text-foreground">{fact.value}</dd>
            {fact.sourceText ? <dd className="text-label text-muted-foreground">{fact.sourceText}</dd> : null}
          </div>
        ))}
      </dl>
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
      {view.amenities.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-body font-semibold text-foreground">{view.labels.amenities}</p>
          <ul className="flex flex-wrap gap-1">
            {view.amenities.map((name) => (
              <li key={name} className="rounded-md bg-muted px-2 py-1 text-label text-muted-foreground">{name}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {view.rules.map((line) => (
        <div key={line.label} className="flex flex-col gap-0.5">
          <p className="text-label text-muted-foreground">{line.label}</p>
          <p className="whitespace-pre-line text-body text-foreground">{line.text}</p>
        </div>
      ))}
    </div>
  );
}
