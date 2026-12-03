const fallbackApiUrl = 'http://localhost:8080';

export const apiBaseUrl = (process.env.EXPO_PUBLIC_API_URL ?? fallbackApiUrl).replace(/\/$/, '');

export const siteUrl = (process.env.EXPO_PUBLIC_SITE_URL ?? 'http://localhost:3101').replace(/\/$/, '');
