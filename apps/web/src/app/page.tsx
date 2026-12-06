import { EmptyState } from '@mungini/ui-web';
import { Home } from 'lucide-react';
import CategoryTiles from '@/components/home/CategoryTiles';
import DiscoveryPagination from '@/components/pagination/DiscoveryPagination';
import PostGrid from '@/components/posts/PostGrid';
import { rootCategories } from '@/utils/layout/categories';
import { loadHome } from '@/services/guest/home.server';
import { homeMetadata } from '@/services/seo/listingMetadata.server';

export const generateMetadata = homeMetadata;

type Props = { searchParams: Promise<{ page?: string }> };

export default async function Page({ searchParams }: Props) {
  const view = await loadHome((await searchParams).page);

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-3 pb-10 pt-2 md:gap-8 md:px-6">
      <h1 className="sr-only">{view.labels.heading}</h1>
      <CategoryTiles items={rootCategories(view.categories)} city={view.city} />
      {view.cards.length === 0 ? (
        <EmptyState icon={<Home />} title={view.labels.empty} />
      ) : (
        <PostGrid cards={view.cards} city={view.city} noPhoto={view.labels.noPhoto} />
      )}
      {view.total > view.pageSize ? <DiscoveryPagination city={view.city} search="" page={view.page} pageSize={view.pageSize} total={view.total} basePath="/" /> : null}
    </main>
  );
}
