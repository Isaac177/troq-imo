import PostCard from '@/components/posts/PostCard';
import type { PostCardData } from '@/types/posts/card';

type Props = { cards: PostCardData[]; city: string; noPhoto: string };

export default function PostGrid({ cards, city, noPhoto }: Props) {
  return (
    <section className="stagger-in smooth-grid grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:gap-x-4 md:gap-y-6 lg:grid-cols-4 xl:grid-cols-5">
      {cards.map((card) => (
        <PostCard key={card.id} offerId={card.id} city={city} href={card.href} title={card.title} price={card.price} place={card.place} facts={card.facts} coverUrl={card.coverUrl} noPhoto={noPhoto} />
      ))}
    </section>
  );
}
