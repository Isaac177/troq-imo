import PropertyAmenitiesList from '@/components/properties/PropertyAmenitiesList';
import type { PostContentView } from '@/hooks/posts/usePostContent';

type Props = { view: PostContentView };

export default function PostContentSections({ view }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-label text-muted-foreground">{view.kind}</p>
        <p className="text-body font-semibold tabular-nums text-foreground">{view.price}</p>
      </div>
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {view.titles.map((line) => (
          <div key={line.label} className="min-w-0"><dt className="text-label text-muted-foreground">{line.label}</dt><dd className="text-body text-foreground">{line.text}</dd></div>
        ))}
      </dl>
      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <p className="text-body font-semibold text-foreground">{view.labels.details}</p>
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {view.facts.map((fact) => (
            <div key={fact.key} className="min-w-0">
              <dt className="text-label text-muted-foreground">{fact.label}</dt>
              <dd className="text-body tabular-nums text-foreground">{fact.value}</dd>
              {fact.source ? <dd className="text-micro text-muted-foreground">{fact.source}</dd> : null}
            </div>
          ))}
        </dl>
      </div>
      {view.place.length > 0 ? (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <p className="text-body font-semibold text-foreground">{view.labels.location}</p>
          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {view.place.map((line) => (
              <div key={line.label} className="min-w-0"><dt className="text-label text-muted-foreground">{line.label}</dt><dd className="text-body text-foreground">{line.text}</dd></div>
            ))}
          </dl>
        </div>
      ) : null}
      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <p className="text-body font-semibold text-foreground">{view.labels.descriptions}</p>
        {view.descriptions.map((line) => (
          <div key={line.label}><p className="text-label text-muted-foreground">{line.label}</p><p className="whitespace-pre-line text-body text-foreground">{line.text}</p></div>
        ))}
      </div>
      <PropertyAmenitiesList title={view.labels.amenities} empty={view.labels.noAmenities} items={view.amenities} />
      {view.rules.length > 0 ? (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          {view.rules.map((line) => (
            <div key={line.label}><p className="text-label text-muted-foreground">{line.label}</p><p className="whitespace-pre-line text-body text-foreground">{line.text}</p></div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
