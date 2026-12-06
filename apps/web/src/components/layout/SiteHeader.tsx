import BrandLogo from '@/components/layout/BrandLogo';
import CategoriesMenu from '@/components/layout/CategoriesMenu';
import HeaderSearch from '@/components/layout/HeaderSearch';
import PostListingButton from '@/components/layout/PostListingButton';
import TopStrip from '@/components/layout/TopStrip';
import type { HeaderData } from '@/types/layout/header';

type Props = { data: HeaderData; appName: string };

export default function SiteHeader({ data, appName }: Props) {
  return (
    <header className="sticky top-0 z-30 bg-background/95 backdrop-blur">
      <TopStrip data={data} />
      <div>
        <div className="relative mx-auto flex w-full max-w-[1280px] items-center gap-2 px-3 pb-3 md:gap-4 md:px-6 md:pb-4">
          <BrandLogo label={appName} className="hidden md:flex" />
          <CategoriesMenu categories={data.categories} city={data.city} />
          <HeaderSearch city={data.city} />
          <PostListingButton />
        </div>
      </div>
    </header>
  );
}
