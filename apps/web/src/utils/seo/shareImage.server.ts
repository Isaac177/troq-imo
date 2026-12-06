import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { SHARE_IMAGE_HEIGHT, SHARE_IMAGE_WIDTH } from '@/utils/seo/site';

const FETCH_TIMEOUT_MS = 6000;
const MAX_SOURCE_BYTES = 12 * 1024 * 1024;
const BRAND_BACKGROUND = '#F4F8F5';

const publicFile = (name: string) => path.join(process.cwd(), 'public', name);

const download = async (url: string): Promise<Buffer | null> => {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!response.ok) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    return bytes.length > 0 && bytes.length <= MAX_SOURCE_BYTES ? bytes : null;
  } catch {
    return null;
  }
};

const badge = async (): Promise<Buffer> => {
  const logo = await sharp(await readFile(publicFile('brand/mungini-logo.png'))).resize({ width: 190 }).toBuffer();
  return sharp(logo).flatten({ background: '#ffffff' }).extend({ top: 14, bottom: 14, left: 18, right: 18, background: '#ffffff' }).png().toBuffer();
};

export const defaultShareFile = async (): Promise<Buffer> => readFile(publicFile('og-default.png'));

export const photoShareImage = async (photoUrl: string): Promise<Buffer | null> => {
  const source = await download(photoUrl);
  if (!source) return null;
  try {
    return await sharp(source)
      .rotate()
      .resize(SHARE_IMAGE_WIDTH, SHARE_IMAGE_HEIGHT, { fit: 'cover', position: 'attention' })
      .composite([{ input: await badge(), left: 32, top: SHARE_IMAGE_HEIGHT - 110 }])
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
  } catch {
    return null;
  }
};

export const logoShareImage = async (logoUrl: string): Promise<Buffer | null> => {
  const source = await download(logoUrl);
  if (!source) return null;
  try {
    const logo = await sharp(source).rotate().resize(420, 420, { fit: 'contain', background: BRAND_BACKGROUND }).toBuffer();
    return await sharp({ create: { width: SHARE_IMAGE_WIDTH, height: SHARE_IMAGE_HEIGHT, channels: 3, background: BRAND_BACKGROUND } })
      .composite([
        { input: logo, left: Math.round((SHARE_IMAGE_WIDTH - 420) / 2), top: Math.round((SHARE_IMAGE_HEIGHT - 420) / 2) },
        { input: await badge(), left: 32, top: SHARE_IMAGE_HEIGHT - 110 },
      ])
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
  } catch {
    return null;
  }
};
