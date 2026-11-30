const MAX_SIDE = 2400;
const QUALITY = 0.9;

export type SupportedImage = { blob: Blob; mimeType: 'image/jpeg' | 'image/png' };

const matches = (bytes: Uint8Array, signature: number[]) => signature.every((value, index) => bytes[index] === value);

const sniff = async (file: Blob): Promise<SupportedImage['mimeType'] | null> => {
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (matches(head, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (matches(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  return null;
};

const convert = async (file: Blob): Promise<SupportedImage | null> => {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITY));
    return blob ? { blob, mimeType: 'image/jpeg' } : null;
  } catch {
    return null;
  }
};

export const toSupportedImage = async (file: Blob): Promise<SupportedImage | null> => {
  const mimeType = await sniff(file);
  return mimeType ? { blob: file, mimeType } : convert(file);
};
