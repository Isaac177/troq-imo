import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import AppProviders from '@/components/app/AppProviders';
import BottomNav from '@/components/layout/BottomNav';
import ScrollbarReveal from '@/components/layout/ScrollbarReveal';
import SiteFooter from '@/components/layout/SiteFooter';
import SiteHeader from '@/components/layout/SiteHeader';
import { createServerI18n } from '@mungini/i18n/server';
import { androidPackage, googleSiteVerification, iosStoreId, siteUrl } from '@/env';
import JsonLd from '@/components/seo/JsonLd';
import AppOpenBanner from '@/components/seo/AppOpenBanner';
import { seoCopy } from '@/services/seo/seoCopy.server';
import { buildMetadata } from '@/utils/seo/buildMetadata';
import { SITE_NAME } from '@/utils/seo/site';
import { organizationData, websiteData } from '@/utils/seo/structuredData';
import { segmentFromCity } from '@/utils/posts/city';
import { currentCity, currentLanguage } from '@/services/guest/context.server';
import { servedCities, servedLanguages } from '@/services/guest/discovery.server';
import { getCategoryTree } from '@/services/guest/listings.server';
import { buildFooter } from '@/services/guest/footer.server';
import { buildCategories } from '@/utils/layout/categories';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const language = await currentLanguage();
  const t = seoCopy(language);
  const base = buildMetadata({ title: t('siteTitle'), description: t('siteDescription'), path: '/', language, absoluteTitle: true });
  return {
    ...base,
    metadataBase: new URL(siteUrl),
    applicationName: SITE_NAME,
    title: { default: t('siteTitle'), template: t('titleTemplate') },
    keywords: t('keywords').split(', '),
    manifest: '/site.webmanifest',
    formatDetection: { telephone: false },
    appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'default' },
    itunes: iosStoreId ? { appId: iosStoreId } : undefined,
    appLinks: {
      android: { package: androidPackage, app_name: SITE_NAME },
      ios: iosStoreId ? { url: siteUrl, app_store_id: iosStoreId, app_name: SITE_NAME } : undefined,
    },
    verification: googleSiteVerification ? { google: googleSiteVerification } : undefined,
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#1D7C4C',
};

type RootLayoutProps = {
  children: ReactNode;
};

export default async function RootLayout({ children }: RootLayoutProps) {
  const [language, city] = await Promise.all([currentLanguage(), currentCity()]);
  const [cities, languages, tree] = await Promise.all([servedCities(), servedLanguages(), getCategoryTree(city, language)]);
  const appName = createServerI18n(language).t('appName');
  const seo = seoCopy(language);
  const categories = buildCategories(tree);
  const data = { cities, languages, city, categories };
  const footer = buildFooter(language, city, categories, cities);

  return (
    <html lang={language}>
      <body className="flex min-h-dvh flex-col bg-background text-foreground">
        <AppProviders language={language}>
          <JsonLd data={[organizationData(seo('organization.description')), websiteData(segmentFromCity(city))]} />
          <AppOpenBanner />
          <ScrollbarReveal />
          <SiteHeader data={data} appName={appName} />
          <div className="flex flex-1 flex-col pb-16 md:pb-0">{children}</div>
          <SiteFooter data={footer} />
          <BottomNav city={city} />
        </AppProviders>
      </body>
    </html>
  );
}
