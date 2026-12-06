import { androidCertFingerprints, androidPackage } from '@/env';

export const dynamic = 'force-dynamic';

export function GET() {
  const body = androidCertFingerprints.length
    ? [
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: { namespace: 'android_app', package_name: androidPackage, sha256_cert_fingerprints: androidCertFingerprints },
        },
      ]
    : [];
  return Response.json(body, { headers: { 'cache-control': 'public, max-age=3600' } });
}
