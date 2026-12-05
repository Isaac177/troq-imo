const KEY = 'mungini-language';
const COOKIE_MAX_AGE = 31536000;

const fromCookie = (): string | null => {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${KEY}=`));
  return match ? match.slice(KEY.length + 1) : null;
};

const fromStorage = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const readStoredLanguage = (): 'en' | 'fr' => ((fromCookie() ?? fromStorage()) === 'en' ? 'en' : 'fr');

export const storeLanguage = (language: string) => {
  document.cookie = `${KEY}=${language}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
  try {
    localStorage.setItem(KEY, language);
  } catch {
    return;
  }
};
