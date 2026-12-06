export const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? process.env.API_URL ?? 'http://localhost:8080';
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3101').replace(/\/$/, '');

export const socialUrls = {
  facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK ?? '',
  instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM ?? '',
  x: process.env.NEXT_PUBLIC_SOCIAL_X ?? '',
  youtube: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE ?? '',
  whatsapp: process.env.NEXT_PUBLIC_SOCIAL_WHATSAPP ?? '',
  tiktok: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK ?? '',
  linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN ?? '',
};

export const androidPackage = process.env.NEXT_PUBLIC_ANDROID_PACKAGE ?? 'com.jogues.mungini';
export const androidCertFingerprints = (process.env.ANDROID_CERT_SHA256 ?? '')
  .split(',')
  .map((value) => value.trim().toUpperCase())
  .filter(Boolean);
export const iosBundleId = process.env.NEXT_PUBLIC_IOS_BUNDLE_ID ?? 'com.mungini.app';
export const iosTeamId = process.env.IOS_TEAM_ID ?? '';
export const iosStoreId = process.env.NEXT_PUBLIC_IOS_STORE_ID ?? '';
export const googleSiteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? '';
export const appReleasesJson = process.env.APP_RELEASES ?? '';
export const playStoreUrl = `https://play.google.com/store/apps/details?id=${androidPackage}`;
export const appStoreUrl = iosStoreId ? `https://apps.apple.com/app/id${iosStoreId}` : '';
export const buildVersion = process.env.NEXT_PUBLIC_BUILD_VERSION ?? '';
