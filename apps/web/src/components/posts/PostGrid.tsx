import PostCard from '@/components/posts/PostCard';
import type { PostCardData } from '@/types/posts/card';

type Props = { cards: PostCardData[]; city: string; noPhoto: string; compact?: boolean };

const wide = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';
const narrow = 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4';

export default function PostGrid({ cards, city, noPhoto, compact = false }: Props) {
  return (
    <section className={`stagger-in smooth-grid grid gap-x-3 gap-y-5 md:gap-x-4 md:gap-y-6 ${compact ? narrow : wide}`}>
      {cards.map((card) => (
        <PostCard key={card.id} offerId={card.id} city={city} href={card.href} title={card.title} price={card.price} place={card.place} facts={card.facts} coverUrl={card.coverUrl} posted={card.posted} noPhoto={noPhoto} />
      ))}
    </section>
  );
}
