import { useEffect, useMemo, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { ownerApi, type PropertyView } from '@/services/owner/owner.api';
import { createAd } from '@/services/posts/posts.api';
import { getProperty } from '@/services/properties/propertyDetail.api';
import { getProduct } from '@/services/product/product.api';
import type { ProductSummary } from '@/types/product/product';
import type { Post } from '@/types/posts/posts';
import { EMPTY_FIELDS, fieldsBody, usePostFields } from '@/hooks/posts/usePostFields';
import { usePostLabels } from '@/hooks/posts/usePostLabels';

type Props = { open: boolean; ownerId: string; presetPropertyId?: string; onCreated: (post: Post) => void };

export const usePostCreate = ({ open, ownerId, presetPropertyId, onCreated }: Props) => {
  const labels = usePostLabels();
  const { client } = useSession();
  const api = useMemo(() => ownerApi(client), [client]);
  const fields = usePostFields(EMPTY_FIELDS);
  const [product, setProduct] = useState<ProductSummary | null>(null);
  const [properties, setProperties] = useState<PropertyView[]>([]);
  const [search, setSearch] = useState('');
  const term = useDebouncedValue(search, 250);
  const [propertyId, setPropertyId] = useState('');
  const [presetProperty, setPresetProperty] = useState<PropertyView | null>(null);
  const [offerKind, setOfferKind] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPropertyId(presetPropertyId ?? '');
    setPresetProperty(null);
    setOfferKind('');
    setSearch('');
    setError(null);
    fields.reset(EMPTY_FIELDS);
    let active = true;
    void getProduct(client).then((value) => {
      if (active) setProduct(value);
    }).catch(() => undefined);
    if (presetPropertyId) {
      void getProperty(client, presetPropertyId).then((result) => {
        if (active && result.data) setPresetProperty(result.data as PropertyView);
      }).catch(() => undefined);
    }
    return () => {
      active = false;
    };
  }, [open, client, presetPropertyId]);

  useEffect(() => {
    if (!open || !ownerId) return;
    let active = true;
    void api.properties(ownerId, 1, 20, term).then((result) => {
      if (active && result.data) setProperties(result.data.items);
    });
    return () => {
      active = false;
    };
  }, [api, open, ownerId, term]);

  const allProperties = presetProperty && !properties.some((item) => item.id === presetProperty.id) ? [presetProperty, ...properties] : properties;
  const property = allProperties.find((item) => item.id === propertyId) ?? null;
  const propertyType = product?.propertyTypes.find((item) => item.code === property?.propertyType) ?? null;
  const kinds = (product?.offerKinds ?? []).filter((kind) => propertyType?.offerKinds.includes(kind.code));
  const visible = (field: string) => Boolean(propertyType?.fields.includes(field));
  const missingRequired = (propertyType?.requiredFields ?? []).some((field) => {
    const key = field as keyof typeof fields.values;
    return String(fields.values[key] ?? '').trim() === '';
  });
  const ready = Boolean(propertyId && offerKind && fields.values.titleEn.trim() && fields.values.titleFr.trim() && fields.values.price.trim() && !missingRequired);

  const choose = (value: string) => {
    setPropertyId(value);
    setOfferKind('');
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    const body = fieldsBody(fields.values);
    const result = await createAd(client, ownerId, { ...body, propertyId, offerKind });
    setBusy(false);
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return;
    }
    onCreated(result.data);
  };

  return {
    labels,
    fields,
    visible,
    propertyOptions: allProperties.map((item) => ({ value: item.id, label: item.nameEn })),
    propertyId,
    choose,
    search,
    setSearch,
    kindOptions: kinds.map((kind) => ({ value: kind.code, label: labels.kind(kind.code) })),
    offerKind,
    setOfferKind,
    hasProperty: Boolean(property),
    ready,
    busy,
    error,
    submit,
  };
};
