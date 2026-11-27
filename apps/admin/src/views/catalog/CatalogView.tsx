import { FadeIn, UnderlineTabs } from '@mungini/ui-web';
import CategoryCatalogSection from '@/components/catalog/CategoryCatalogSection';
import TemplateCatalogSection from '@/components/catalog/TemplateCatalogSection';
import { useAdminCatalog } from '@/hooks/catalog/useAdminCatalog';

export default function CatalogView() {
  const view = useAdminCatalog();

  return (
    <div className="flex flex-col gap-4">
      <UnderlineTabs items={view.tabItems} value={view.tab} onChange={view.setTab} ariaLabel={view.labels.tabs} />
      <FadeIn swapKey={view.tab}>
        {view.tab === 'categories'
          ? <CategoryCatalogSection timezone={view.timezone} onCatalogChanged={view.reload} />
          : <TemplateCatalogSection catalog={view} />}
      </FadeIn>
    </div>
  );
}
