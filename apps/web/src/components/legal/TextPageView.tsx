import { createServerI18n } from '@mungini/i18n/server';
import { formatDay, parseTextPage } from '@mungini/utils';
import TextPageBody from '@/components/legal/TextPageBody';
import { currentLanguage } from '@/services/guest/context.server';
import { loadTextPage } from '@/services/guest/textPage.server';

export default async function TextPageView({ slug }: { slug: string }) {
  const language = await currentLanguage();
  const page = await loadTextPage(slug);
  const shell = createServerI18n(language).getFixedT(language, 'guestShell') as unknown as (key: string) => string;

  if (!page) {
    return (
      <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-3 px-3 py-8 md:px-6 md:py-12">
        <p className="text-body text-muted-foreground">{shell('legalUnavailable')}</p>
      </main>
    );
  }

  const french = language === 'fr';
  const title = french ? page.titleFr : page.titleEn;
  const body = french ? page.bodyFr : page.bodyEn;

  return (
    <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-4 px-3 py-8 md:px-6 md:py-12">
      <header className="flex flex-col gap-1">
        <h1 className="text-title font-semibold">{title}</h1>
        <p className="text-label text-muted-foreground">{shell('legalUpdated')} {formatDay(page.updatedAt, 'Africa/Kinshasa')}</p>
      </header>
      <TextPageBody blocks={parseTextPage(body)} />
    </main>
  );
}
