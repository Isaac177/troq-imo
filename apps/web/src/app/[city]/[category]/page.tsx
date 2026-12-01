import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EmptyState } from '@mungini/ui-web';
import { Home } from 'lucide-react';
import DiscoveryPagination from '@/components/pagination/DiscoveryPagination';
import PostGrid from '@/components/posts/PostGrid';
import { loadCategory } from '@/services/guest/category.server';

type Props = {
  params: Promise<{ city: string; category: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, category } = await params;
  const view = await loadCategory(city, category, undefined);
  return view ? { title: view.name, alternates: { canonical: view.path } } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { city, category } = await params;
  const view = await loadCategory(city, category, (await searchParams).page);
  if (!view) notFound();

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-3 pb-10 pt-2 md:gap-6 md:px-6">
      <h1 className="text-title font-semibold md:text-[24px]">{view.name}</h1>
      {view.cards.length === 0 ? (
        <EmptyState icon={<Home />} title={view.labels.empty} />
      ) : (
        <PostGrid cards={view.cards} city={view.city} noPhoto={view.labels.noPhoto} />
      )}
      {view.total > view.pageSize ? <DiscoveryPagination city={view.city} search="" page={view.page} pageSize={view.pageSize} total={view.total} basePath={view.path} /> : null}
    </main>
  );
}
