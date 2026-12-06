import { getSeller } from '@/services/guest/sellers.server';
import { logoShareImage } from '@/utils/seo/shareImage.server';
import { fallbackResponse, jpegResponse } from '@/utils/seo/shareResponse';

export const runtime = 'nodejs';

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  const { id } = await params;
  const requested = new URL(request.url).searchParams.get('city');
  const city = requested === 'KIN' ? 'KIN' : 'GOMA';
  const seller = await getSeller(city, id);
  const image = seller?.logoUrl ? await logoShareImage(seller.logoUrl) : null;
  return image ? jpegResponse(image) : fallbackResponse();
}
