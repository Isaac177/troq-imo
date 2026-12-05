'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { ThemeToggle } from '@mungini/ui-web';
import AccountLinks from '@/components/layout/AccountLinks';
import BrandLogo from '@/components/layout/BrandLogo';
import CityPicker from '@/components/layout/CityPicker';
import LanguagePicker from '@/components/layout/LanguagePicker';
import { useSiteHeader } from '@/hooks/layout/useSiteHeader';
import type { HeaderData } from '@/types/layout/header';
import { segmentFromCity } from '@/utils/posts/city';

type Props = { data: HeaderData };

export default function TopStrip({ data }: Props) {
  const header = useSiteHeader();

  return (
    <div className="mx-auto flex h-11 w-full max-w-[1280px] items-center gap-1 px-3 md:h-10 md:px-6">
      <BrandLogo label={header.labels.appName} className="md:hidden" />
      <nav className="hidden items-center gap-4 text-body text-muted-foreground md:flex">
        <Link href={`/${segmentFromCity(data.city)}/posts`} className="transition-colors duration-200 ease-in-out hover:text-foreground">
          {header.labels.posts}
        </Link>
        <Link href="/favorites" className="flex items-center gap-1 transition-colors duration-200 ease-in-out hover:text-foreground">
          <Heart className="size-4" aria-hidden="true" />
          {header.labels.favorites}
        </Link>
      </nav>
      <div className="flex-1" />
      <div className="hidden items-center gap-1 md:flex">
        <LanguagePicker languages={data.languages} change={header.changeLanguage} />
        <ThemeToggle lightLabel={header.labels.light} darkLabel={header.labels.dark} />
      </div>
      <div className="md:hidden">
        <CityPicker cities={data.cities} initialCity={data.city} />
      </div>
      <AccountLinks status={header.status} name={header.name} avatarUrl={header.avatarUrl} labels={header.labels} logout={header.logout} openLogin={header.openLogin} openRegister={header.openRegister} />
    </div>
  );
}
