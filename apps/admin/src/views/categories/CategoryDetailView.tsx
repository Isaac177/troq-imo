import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, EmptyState, FadeIn, Section, Skeleton, UnderlineTabs } from '@mungini/ui-web';
import CategoryAmenitiesPanel from '@/components/categoryAmenities/CategoryAmenitiesPanel';
import CategoryAttributesPanel from '@/components/categories/CategoryAttributesPanel';
import CategoryRulesPanel from '@/components/categories/CategoryRulesPanel';
import { useCategoryDetail } from '@/hooks/categories/useCategoryDetail';

export default function CategoryDetailView() {
  const page = useCategoryDetail();
  const detail = page.detail;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/categories"><ArrowLeft aria-hidden="true" />{page.labels.back}</Link></Button>
      <Section title={detail?.name ?? ''} description={detail?.path}>
        {page.forbidden ? (
          <EmptyState title={page.labels.forbidden} description={page.labels.forbiddenHint} icon={<ShieldAlert />} />
        ) : page.failed ? (
          <EmptyState title={page.labels.failed} description={page.labels.failedHint} />
        ) : page.loading || !detail ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <div className="flex flex-col gap-4">
            <UnderlineTabs items={page.tabItems} value={page.tab} onChange={page.changeTab} ariaLabel={page.labels.tabs} />
            <FadeIn swapKey={page.tab}>
              {page.tab === 'rules' ? <CategoryRulesPanel detail={detail} onSaved={page.reload} /> : page.tab === 'attributes' ? <CategoryAttributesPanel categoryId={detail.id} /> : <CategoryAmenitiesPanel categoryId={detail.id} />}
            </FadeIn>
          </div>
        )}
      </Section>
    </div>
  );
}
