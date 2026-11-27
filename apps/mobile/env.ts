const fallbackApiUrl = 'http://localhost:8080';

export const apiBaseUrl = (process.env.EXPO_PUBLIC_API_URL ?? fallbackApiUrl).replace(/\/$/, '');
