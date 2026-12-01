import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import Link from 'next/link';
import FavoriteButton from '@/components/favorites/FavoriteButton';
import PostImpression from '@/components/posts/PostImpression';

type Props = { offerId: string; city: string; href: string; title: string; price: string; place: string; facts: string; coverUrl: string | null | undefined; posted: string; noPhoto: string };

export default function PostCard({ offerId, city, href, title, price, place, facts, coverUrl, posted, noPhoto }: Props) {
  return (
    <div className="group relative min-w-0">
      <Link href={href} className="relative flex min-w-0 flex-col gap-2 rounded-card">
        <PostImpression offerId={offerId} city={city} />
        <div className="aspect-square w-full overflow-hidden rounded-card bg-muted">
          {coverUrl ? (
            <img src={coverUrl} alt={title} className="size-full object-cover transition-transform duration-300 ease-in-out group-hover:scale-105" loading="lazy" />
          ) : (
            <div className="flex size-full items-center justify-center text-label text-muted-foreground">{noPhoto}</div>
          )}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="line-clamp-2 text-body font-bold text-foreground transition-colors duration-200 ease-in-out group-hover:text-primary">{title}</p>
          <p className={cn(textTones.count, 'text-body font-semibold tabular-nums')}>{price}</p>
          <p className="truncate text-label text-muted-foreground">{place}</p>
          {facts ? <p className="truncate text-label text-muted-foreground">{facts}</p> : null}
          {posted ? <p className="truncate text-label tabular-nums text-muted-foreground">{posted}</p> : null}
        </div>
      </Link>
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-square overflow-hidden rounded-card">
        <FavoriteButton offerId={offerId} className="absolute right-2 top-2" />
      </div>
    </div>
  );
}
