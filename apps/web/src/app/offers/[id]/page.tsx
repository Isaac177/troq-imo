import { notFound, redirect } from 'next/navigation';
import { currentCity } from '@/services/guest/context.server';
import { getOffer } from '@/services/guest/offers.server';
import { segmentFromCity } from '@/utils/posts/city';
import { slugTitle } from '@/utils/posts/format';
import { postSlug } from '@/utils/posts/slug';

type Props = { params: Promise<{ id: string }> };

export default async function OfferRedirect({ params }: Props) {
  const { id } = await params;
  const city = await currentCity();
  const post = await getOffer(city, id);
  if (!post) notFound();
  redirect(`/${segmentFromCity(city)}/posts/${postSlug(slugTitle(post), post.id)}`);
}
