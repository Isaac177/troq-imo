import type { PostContentView } from '@/hooks/posts/usePostContent';

type Props = { view: PostContentView };

export default function PostContent({ view }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-label text-muted-foreground">{view.kind}</p>
        <p className="text-body font-semibold tabular-nums text-foreground">{view.price}</p>
      </div>
      {view.titles.map((line) => (
        <div key={line.label} className="flex flex-col gap-0.5">
          <p className="text-label text-muted-foreground">{line.label}</p>
          <p className="text-body text-foreground">{line.text}</p>
        </div>
      ))}
      <p className="text-body font-semibold text-foreground">{view.labels.descriptions}</p>
      {view.descriptions.map((line) => (
        <div key={line.label} className="flex flex-col gap-0.5">
          <p className="text-label text-muted-foreground">{line.label}</p>
          <p className="whitespace-pre-line text-body text-foreground">{line.text}</p>
        </div>
      ))}
    </div>
  );
}
