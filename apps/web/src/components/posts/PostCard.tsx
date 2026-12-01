import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import Link from 'next/link';
import PostImpression from '@/components/posts/PostImpression';

type Props = { offerId: string; city: string; href: string; title: string; price: string; place: string; kind: string; facts: string; coverUrl: string | null | undefined; noPhoto: string };

export default function PostCard({ offerId, city, href, title, price, place, kind, facts, coverUrl, noPhoto }: Props) {
  return (
    <Link href={href} className="group relative flex flex-col overflow-hidden rounded-card border border-border bg-card transition-colors duration-200 ease-in-out hover:bg-muted/40">
      <PostImpression offerId={offerId} city={city} />
      {coverUrl ? (
        <img src={coverUrl} alt={title} className="h-[160px] w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex h-[160px] w-full items-center justify-center bg-muted text-label text-muted-foreground">{noPhoto}</div>
      )}
      <div className="flex flex-col gap-1 p-3">
        <p className="text-label text-muted-foreground">{kind}</p>
        <p className={cn(textTones.identity, 'truncate text-body font-medium')}>{title}</p>
        <p className={cn(textTones.count, 'text-body font-semibold tabular-nums')}>{price}</p>
        <p className="truncate text-label text-muted-foreground">{place}</p>
        {facts ? <p className="truncate text-label text-muted-foreground">{facts}</p> : null}
      </div>
    </Link>
  );
}
