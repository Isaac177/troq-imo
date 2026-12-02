import type { ReactNode } from 'react';
import { EmptyState } from '@mungini/ui-web';
import { Home } from 'lucide-react';
import CategoryTiles from '@/components/home/CategoryTiles';
import CategoryTrail from '@/components/listing/CategoryTrail';
import ActiveFilters from '@/components/filters/ActiveFilters';
import FilterNavigation from '@/components/filters/FilterNavigation';
import FiltersSidebar from '@/components/filters/FiltersSidebar';
import ResultsFrame from '@/components/filters/ResultsFrame';
import ResultsToolbar from '@/components/filters/ResultsToolbar';
import DiscoveryPagination from '@/components/pagination/DiscoveryPagination';
import PostGrid from '@/components/posts/PostGrid';
import type { loadListing } from '@/services/guest/listing.server';

type Props = { view: NonNullable<Awaited<ReturnType<typeof loadListing>>>; header?: ReactNode };

export default function ListingView({ view, header }: Props) {
  const { facets } = view;
  const { q = '', ...rest } = view.filters;

  return (
    <FilterNavigation>
      <main className="mx-auto flex w-full max-w-[1280px] gap-6 px-3 pb-10 pt-2 md:px-6">
        {facets ? <FiltersSidebar facets={facets} /> : null}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <CategoryTrail trail={view.trail} allLabel={view.labels.allCategories} allHref={`/${view.path.split('/')[1]}/posts`} />
          {header ?? <h1 className="text-title font-semibold md:text-[24px]">{view.title}</h1>}
          {view.subcategories.length > 0 ? <CategoryTiles items={view.subcategories} city={view.city} grid="sm:grid-cols-2 xl:grid-cols-3" /> : null}
          <ResultsFrame>
            {facets ? <ResultsToolbar facets={facets} total={view.total} /> : null}
            {facets ? <ActiveFilters facets={facets} /> : null}
            {view.cards.length === 0 ? <EmptyState icon={<Home />} title={view.labels.empty} /> : <PostGrid cards={view.cards} city={view.city} noPhoto={view.labels.noPhoto} compact />}
            {view.total > view.pageSize ? <DiscoveryPagination city={view.city} search={q} page={view.page} pageSize={view.pageSize} total={view.total} basePath={view.path} params={rest} /> : null}
          </ResultsFrame>
        </div>
      </main>
    </FilterNavigation>
  );
}
