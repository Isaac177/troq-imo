import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useCatalogCopy } from '@mungini/ui-native';
import type { AttributeDefinition, AttributeValue, CategoryNode, ValidationViolation } from '@mungini/types';
import { formatNumber, violationMessage } from '@mungini/utils';
import type { ListingFormView } from '@/hooks/host/useListingForm';
import { fetchAmenityGroups, fetchLanguages } from '@/services/host/schema.api';

type Translate = (key: string, params?: Record<string, string | number>) => string;

type CategoryChoice = { value: string; label: string; depth: number; leaf: boolean };

const flattenChoices = (nodes: CategoryNode[], depth = 0): CategoryChoice[] =>
  nodes.flatMap((node) => [{ value: node.id, label: node.name, depth, leaf: node.children.length === 0 }, ...flattenChoices(node.children, depth + 1)]);

const pathOf = (nodes: CategoryNode[], id: string, trail: string[] = []): string => {
  for (const node of nodes) {
    const names = [...trail, node.name];
    if (node.id === id) return names.join(' / ');
    const found = pathOf(node.children, id, names);
    if (found) return found;
  }
  return '';
};

export const useListingFields = (view: ListingFormView) => {
  const copy = useCatalogCopy();
  const { client } = useSession();
  const [languages, setLanguages] = useState<string[]>([]);
  const [amenityGroups, setAmenityGroups] = useState<Record<string, string>>({});
  const { t: tCommon } = useTranslation('common');
  const { t: tForm, i18n } = useTranslation('listingForm');
  const { t: tPrice } = useTranslation('priceModels');
  const { t: tErrors } = useTranslation('catalogErrors');
  const form = tForm as unknown as Translate;
  const prices = tPrice as unknown as Translate;
  const errors = tErrors as unknown as Translate;
  const { attributes } = view;

  useEffect(() => {
    let live = true;
    void fetchLanguages(client).then((items) => live && setLanguages(items)).catch(() => live && setLanguages([]));
    return () => {
      live = false;
    };
  }, [client]);

  useEffect(() => {
    let live = true;
    void fetchAmenityGroups(client, i18n.language).then((groups) => live && setAmenityGroups(groups)).catch(() => live && setAmenityGroups({}));
    return () => {
      live = false;
    };
  }, [client, i18n.language]);

  const languageLabel = (code: string) => (code === 'en' ? tCommon('english') : code === 'fr' ? tCommon('french') : code.toUpperCase());
  const message = (violation: ValidationViolation | null, label: string) =>
    violation ? violationMessage(violation, { translate: errors, label, formatNumber: (value) => formatNumber(value, i18n.language) }) : undefined;
  const definitionOf = (key: string | null) => attributes.visible.find((item) => item.key === key) ?? null;

  return {
    copy,
    languageOptions: languages.map((code) => ({ value: code, label: languageLabel(code) })),
    t: form,
    categoryChoices: useMemo(() => flattenChoices(view.tree.tree), [view.tree.tree]),
    categoryLabel: useMemo(() => pathOf(view.tree.tree, view.categoryId), [view.tree.tree, view.categoryId]),
    typeOptions: view.allowedTypes.map((code) => ({ value: code, label: prices(`listingTypes.${code}`) })),
    regionOptions: view.regions.map((region) => {
      const parent = view.regions.find((item) => item.id === region.parentId);
      return { value: region.id, label: parent ? `${parent.name} / ${region.name}` : region.name };
    }),
    unitOptions: useMemo(() => Object.entries(copy.units).map(([value, label]) => ({ value, label: String(label) })), [copy]),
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

export type ListingFieldsView = ReturnType<typeof useListingFields>;
