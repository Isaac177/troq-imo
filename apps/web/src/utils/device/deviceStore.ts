const DEVICE_KEY = 'mungini-device';
const DEVICE_COOKIE = 'mungini-device';
const ONE_YEAR = 31536000;
const DEVICE_PATTERN = /^dev-[0-9a-f]{32}$/;

export const readDeviceId = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(DEVICE_KEY);
    if (stored && DEVICE_PATTERN.test(stored)) return stored;
  } catch {
    return null;
  }
  return null;
};

export const writeDeviceId = (deviceId: string) => {
  try {
    window.localStorage.setItem(DEVICE_KEY, deviceId);
  } catch {
    return;
  }
  document.cookie = `${DEVICE_COOKIE}=${deviceId}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
};
