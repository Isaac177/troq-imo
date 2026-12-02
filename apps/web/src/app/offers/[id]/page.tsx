import { notFound, redirect } from 'next/navigation';
import { currentCity } from '@/services/guest/context.server';
import { currentLanguage } from '@/services/guest/context.server';
import { getListing } from '@/services/guest/listings.server';
import { segmentFromCity } from '@/utils/posts/city';
import { postSlug } from '@/utils/posts/slug';

type Props = { params: Promise<{ id: string }> };

export default async function OfferRedirect({ params }: Props) {
  const { id } = await params;
  const city = await currentCity();
  const post = await getListing(city, id, await currentLanguage());
  if (!post) notFound();
  redirect(`/${segmentFromCity(city)}/posts/${postSlug(post.title, post.id)}`);
}
