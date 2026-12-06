import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

const packageVersion = (JSON.parse(readFileSync(path.resolve(__dirname, 'package.json'), 'utf8')) as { version: string }).version;

const repoRoot = path.resolve(__dirname, '../..');

const nextConfig: NextConfig = {
  output: 'standalone',
  env: { NEXT_PUBLIC_BUILD_VERSION: process.env.NEXT_PUBLIC_BUILD_VERSION || packageVersion },
  transpilePackages: ['@mungini/i18n', '@mungini/api', '@mungini/session', '@mungini/ui-web', '@mungini/utils', '@mungini/theme'],
  outputFileTracingRoot: repoRoot,
  turbopack: {
    root: repoRoot,
  },
  async rewrites() {
    const ownerDev = process.env.OWNER_DEV_URL;
    return ownerDev ? [{ source: '/owner/:path*', destination: `${ownerDev}/owner/:path*` }] : [];
  },
};

export default nextConfig;
