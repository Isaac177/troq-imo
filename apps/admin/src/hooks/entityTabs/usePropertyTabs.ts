import { PROPERTY_FIGURES, PROPERTY_GATES, PROPERTY_GROUPS, PROPERTY_SECTIONS } from './propertySections';
import { useEntityTabs } from './useEntityTabs';

export const usePropertyTabs = (propertyId: string) =>
  useEntityTabs({ namespace: 'adminPropertyTabs', base: `/api/admin/properties/${propertyId}`, groups: PROPERTY_GROUPS, sections: PROPERTY_SECTIONS, figures: PROPERTY_FIGURES, gates: PROPERTY_GATES });
