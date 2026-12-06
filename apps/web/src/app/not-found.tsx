import Link from 'next/link';
import { createServerI18n } from '@mungini/i18n/server';
import NotFoundIllustration from '@/components/notFound/NotFoundIllustration';
import { currentCity, currentLanguage } from '@/services/guest/context.server';
import { segmentFromCity } from '@/utils/posts/city';

export default async function NotFound() {
  const [language, city] = await Promise.all([currentLanguage(), currentCity()]);
  const t = createServerI18n(language).getFixedT(language, 'guestShell') as unknown as (key: string) => string;
  const segment = segmentFromCity(city);
  return (
    <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col items-center justify-center gap-5 px-4 py-10 text-center md:py-16">
      <NotFoundIllustration />
      <div className="flex flex-col gap-2">
        <h1 className="text-title font-semibold text-foreground">{t('notFoundTitle')}</h1>
        <p className="text-body text-muted-foreground">{t('notFoundBody')}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Link href="/" className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-body font-medium text-primary-foreground transition-colors duration-200 ease-in-out hover:bg-primary-hover">{t('notFoundHome')}</Link>
        <Link href={`/${segment}/posts`} className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-4 text-body font-medium text-foreground transition-colors duration-200 ease-in-out hover:bg-muted">{t('notFoundBrowse')}</Link>
      </div>
    </main>
  );
}
