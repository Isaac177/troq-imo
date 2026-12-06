import { iosBundleId, iosTeamId } from '@/env';
import { APP_LINK_EXACT_PATHS, APP_LINK_PATH_PREFIXES } from '@/utils/links/appLinkPaths';

export const dynamic = 'force-dynamic';

export function GET() {
  if (!iosTeamId) return Response.json({ applinks: { details: [] } });
  const components = [
    ...APP_LINK_EXACT_PATHS.map((path) => ({ '/': path })),
    ...APP_LINK_PATH_PREFIXES.map((path) => ({ '/': `${path}/*` })),
    ...APP_LINK_PATH_PREFIXES.map((path) => ({ '/': path })),
  ];
  return Response.json(
    { applinks: { details: [{ appIDs: [`${iosTeamId}.${iosBundleId}`], components }] } },
    { headers: { 'cache-control': 'public, max-age=3600' } },
  );
}
