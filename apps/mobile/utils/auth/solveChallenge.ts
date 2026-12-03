import { sha256 } from '@/utils/auth/sha256';

const MAX_ATTEMPTS = 3_000_000;
const SLICE = 400;

const leadingZeroBits = (bytes: Uint8Array): number => {
  let bits = 0;
  for (const byte of bytes) {
    if (byte === 0) {
      bits += 8;
      continue;
    }
    return bits + Math.clz32(byte) - 24;
  }
  return bits;
};

const yieldToUi = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export const solveChallenge = async (token: string, difficulty: number): Promise<string | null> => {
  const encoder = new TextEncoder();
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    if (attempt % SLICE === 0) await yieldToUi();
    if (leadingZeroBits(sha256(encoder.encode(`${token}:${attempt}`))) >= difficulty) return String(attempt);
  }
  return null;
};
