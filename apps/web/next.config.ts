import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@mungini/i18n', '@mungini/api', '@mungini/session', '@mungini/ui-web', '@mungini/utils', '@mungini/theme'],
  turbopack: {
    root: path.resolve(__dirname, '../..'),
  },
  async rewrites() {
    const ownerDev = process.env.OWNER_DEV_URL;
    return ownerDev ? [{ source: '/owner/:path*', destination: `${ownerDev}/owner/:path*` }] : [];
  },
};

export default nextConfig;
