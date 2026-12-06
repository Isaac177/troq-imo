import { releaseFor, type AppPlatform } from '@/utils/links/appReleases';

export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  const requested = new URL(request.url).searchParams.get('platform');
  const platform: AppPlatform = requested === 'ios' ? 'ios' : 'android';
  const release = releaseFor(platform);
  return Response.json({ platform, release }, { headers: { 'cache-control': 'public, max-age=300' } });
}
