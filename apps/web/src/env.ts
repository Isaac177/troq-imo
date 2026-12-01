export const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? process.env.API_URL ?? 'http://localhost:8080';
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3101').replace(/\/$/, '');
export const ownerUrl = (process.env.NEXT_PUBLIC_OWNER_URL ?? '').replace(/\/$/, '');

export const socialUrls = {
  facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK ?? '',
  instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM ?? '',
  x: process.env.NEXT_PUBLIC_SOCIAL_X ?? '',
  youtube: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE ?? '',
  whatsapp: process.env.NEXT_PUBLIC_SOCIAL_WHATSAPP ?? '',
  tiktok: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK ?? '',
  linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN ?? '',
};
