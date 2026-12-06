import { usePropertyTabs } from '@/hooks/entityTabs/usePropertyTabs';
import EntityTabsPanel from './EntityTabsPanel';

export default function PropertyTabs({ propertyId }: { propertyId: string }) {
  return <EntityTabsPanel view={usePropertyTabs(propertyId)} />;
}
