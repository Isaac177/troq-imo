const MAX_ATTEMPTS = 3_000_000;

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

export const solveChallenge = async (token: string, difficulty: number): Promise<string | null> => {
  if (typeof crypto === 'undefined' || !crypto.subtle) return null;
  const encoder = new TextEncoder();
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(`${token}:${attempt}`)));
    if (leadingZeroBits(digest) >= difficulty) return String(attempt);
  }
  return null;
};
