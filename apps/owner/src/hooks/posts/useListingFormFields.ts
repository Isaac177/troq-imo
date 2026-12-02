import { useMemo } from 'react';
import { useTranslation } from '@mungini/i18n';
import type { AttributeDefinition, AttributeValue, CategoryNode, ValidationViolation } from '@mungini/types';
import { createCatalogCopy, formatNumber, violationMessage } from '@mungini/utils';
import type { SelectOption } from '@mungini/ui-web';
import type { ListingFormView } from '@/hooks/posts/useListingForm';
import { useAmenityGroupLabels } from '@/hooks/posts/useAmenityGroupLabels';

type Translate = (key: string, params?: Record<string, string | number>) => string;

const tree = (nodes: CategoryNode[], trail: string[] = [], depth = 0): SelectOption[] =>
  nodes.flatMap((node) => {
    const names = [...trail, node.name];
    const leaf = node.children.length === 0;
    const own: SelectOption = { value: node.id, label: node.name, depth, heading: !leaf, keywords: names };
    return [own, ...tree(node.children, names, depth + 1)];
  });

const pathOf = (nodes: CategoryNode[], id: string, trail: string[] = []): string => {
  for (const node of nodes) {
    const names = [...trail, node.name];
    if (node.id === id) return names.join(' / ');
    const found = pathOf(node.children, id, names);
    if (found) return found;
  }
  return '';
};

export const useListingFormFields = (view: ListingFormView) => {
  const { t: tAttributes, i18n } = useTranslation('attributes');
  const { t: tPrice } = useTranslation('priceModels');
  const { t: tErrors } = useTranslation('catalogErrors');
  const { t: tForm } = useTranslation('listingForm');
  const { t: tPosts } = useTranslation('ownerPosts');
  const form = tForm as unknown as Translate;
  const posts = tPosts as unknown as Translate;
  const errors = tErrors as unknown as Translate;
  const prices = tPrice as unknown as Translate;
  const copy = useMemo(
    () => createCatalogCopy({ locale: i18n.language, attributes: tAttributes as unknown as Translate, priceModels: prices }),
    [i18n.language, tAttributes, prices],
  );
  const amenityGroups = useAmenityGroupLabels();
  const { attributes } = view;
  const message = (violation: ValidationViolation | null, label: string) =>
    violation ? violationMessage(violation, { translate: errors, label, formatNumber: (value) => formatNumber(value, i18n.language) }) : undefined;
  const definitionOf = (key: string | null) => attributes.visible.find((item) => item.key === key) ?? null;

  return {
    copy,
    t: form,
    owner: posts,
    categoryOptions: useMemo(() => tree(view.tree.tree), [view.tree.tree]),
    categoryLabel: useMemo(() => pathOf(view.tree.tree, view.categoryId), [view.tree.tree, view.categoryId]),
    typeOptions: view.allowedTypes.map((code) => ({ value: code, label: prices(`listingTypes.${code}`) })),
    regionOptions: view.regions.map((region) => {
      const parent = view.regions.find((item) => item.id === region.parentId);
      return { value: region.id, label: parent ? `${parent.name} / ${region.name}` : region.name };
    }),
    unitOptions: useMemo<SelectOption[]>(() => Object.entries(copy.units).map(([value, label]) => ({ value, label })), [copy]),
    priceErrors: {
      model: message(view.price.violations.find((item) => item.key === 'price.model') ?? null, copy.price.model),
      cdf: message(view.price.violations.find((item) => item.key === 'price.cdf') ?? null, copy.price.amount),
    },
    sections: attributes.sections.map((section) => ({
      key: section.key,
      label: section.key === 'other' ? form('groups.other') : section.label,
      fields: section.attributes.map((definition: AttributeDefinition) => {
        const parent = definition.dependsOnKey ? definitionOf(definition.dependsOnKey) : null;
        return {
          definition,
          value: attributes.values[definition.key] as AttributeValue | undefined,
          options: attributes.optionsOf(definition.key),
          groupLabels: definition.optionSet === 'amenities' ? amenityGroups : undefined,
          error: message(attributes.errorFor(definition.key), definition.label),
          dependency: definition.dependsOnKey ? { label: parent?.label ?? definition.dependsOnKey, selected: Boolean(attributes.values[definition.dependsOnKey]) } : undefined,
          onChange: (value: AttributeValue) => attributes.setValue(definition.key, value),
        };
      }),
    })),
  };
};

export type ListingFormFieldsView = ReturnType<typeof useListingFormFields>;
