import { getListing } from '@/services/guest/listings.server';
import { photoShareImage } from '@/utils/seo/shareImage.server';
import { fallbackResponse, jpegResponse } from '@/utils/seo/shareResponse';

export const runtime = 'nodejs';

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  const { id } = await params;
  const requested = new URL(request.url).searchParams.get('city');
  const city = requested === 'KIN' ? 'KIN' : 'GOMA';
  const post = await getListing(city, id, 'fr');
  const photo = post?.photos.find((item) => item.isCover) ?? post?.photos[0];
  const image = photo ? await photoShareImage(photo.url) : null;
  return image ? jpegResponse(image) : fallbackResponse();
}
