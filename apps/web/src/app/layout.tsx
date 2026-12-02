import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import AppProviders from '@/components/app/AppProviders';
import ScrollbarReveal from '@/components/layout/ScrollbarReveal';
import SiteFooter from '@/components/layout/SiteFooter';
import SiteHeader from '@/components/layout/SiteHeader';
import { createServerI18n } from '@mungini/i18n/server';
import { ownerUrl, siteUrl } from '@/env';
import { currentCity, currentLanguage } from '@/services/guest/context.server';
import { servedCities, servedLanguages } from '@/services/guest/discovery.server';
import { getCategoryTree } from '@/services/guest/listings.server';
import { buildFooter } from '@/services/guest/footer.server';
import { buildCategories } from '@/utils/layout/categories';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: createServerI18n('en').t('appName'),
};

type RootLayoutProps = {
  children: ReactNode;
};

export default async function RootLayout({ children }: RootLayoutProps) {
  const [language, city] = await Promise.all([currentLanguage(), currentCity()]);
  const [cities, languages, tree] = await Promise.all([servedCities(), servedLanguages(), getCategoryTree(city, language)]);
  const appName = createServerI18n(language).t('appName');
  const categories = buildCategories(tree);
  const data = { cities, languages, city, categories, ownerUrl };
  const footer = buildFooter(language, city, categories, cities);

  return (
    <html lang={language}>
      <body className="flex min-h-dvh flex-col bg-background text-foreground">
        <AppProviders language={language}>
          <ScrollbarReveal />
          <SiteHeader data={data} appName={appName} />
          <div className="flex flex-1 flex-col">{children}</div>
          <SiteFooter data={footer} />
        </AppProviders>
      </body>
    </html>
  );
}
