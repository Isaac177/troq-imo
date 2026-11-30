import { useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { ownerApi, type PropertyView } from '@/services/owner/owner.api';
import { addPostPhoto, createAd, getKindAvailability } from '@/services/posts/posts.api';
import { getProperty } from '@/services/properties/propertyDetail.api';
import { getProduct } from '@/services/product/product.api';
import type { ProductSummary } from '@/types/product/product';
import type { KindAvailability, Post } from '@/types/posts/posts';
import { EMPTY_FIELDS, fieldsBody, usePostFields } from '@/hooks/posts/usePostFields';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { usePhotoManager } from '@/hooks/media/usePhotoManager';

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
  const [availability, setAvailability] = useState<KindAvailability[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const createdRef = useRef<string | null>(null);

  const photos = usePhotoManager({
    mode: 'deferred',
    maxFiles: 12,
    upload: async (payload) => {
      const offerId = createdRef.current;
      if (!offerId) return { error: labels.error(null) };
      const result = await addPostPhoto(client, ownerId, offerId, payload);
      return result.error || !result.data ? { error: result.error ?? labels.error(null) } : { id: result.data.id, url: result.data.url };
    },
  });

  useEffect(() => {
    if (!open) return;
    createdRef.current = null;
    setPropertyId(presetPropertyId ?? '');
    setPresetProperty(null);
    setOfferKind('');
    setAvailability([]);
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

  useEffect(() => {
    if (!open || !propertyId || !ownerId) {
      setAvailability([]);
      return;
    }
    let active = true;
    void getKindAvailability(client, ownerId, propertyId).then((result) => {
      if (active) setAvailability(result.data ?? []);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [client, open, ownerId, propertyId]);

  const allProperties = presetProperty && !properties.some((item) => item.id === presetProperty.id) ? [presetProperty, ...properties] : properties;
  const property = allProperties.find((item) => item.id === propertyId) ?? null;
  const propertyType = product?.propertyTypes.find((item) => item.code === property?.propertyType) ?? null;
  const kinds = (product?.offerKinds ?? []).filter((kind) => propertyType?.offerKinds.includes(kind.code));
  const blocked = (code: string) => availability.find((item) => item.offerKind === code && !item.available) ?? null;
  const conflict = blocked(offerKind);
  const visible = (field: string) => Boolean(propertyType?.fields.includes(field));
  const missingRequired = (propertyType?.requiredFields ?? []).some((field) => {
    const key = field as keyof typeof fields.values;
    return String(fields.values[key] ?? '').trim() === '';
  });
  const ready = Boolean(propertyId && offerKind && fields.values.titleEn.trim() && fields.values.titleFr.trim() && (fields.values.priceOnRequest || fields.values.price.trim()) && !missingRequired);

  const choose = (value: string) => {
    setPropertyId(value);
    setOfferKind('');
  };

  useEffect(() => {
    if (offerKind && blocked(offerKind)) setOfferKind('');
  }, [availability, offerKind]);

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
    createdRef.current = result.data.id;
    if (photos.total > 0) await photos.start(result.data.id);
    createdRef.current = null;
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
    kindOptions: kinds.map((kind) => ({
      value: kind.code,
      label: blocked(kind.code) ? `${labels.kind(kind.code)} - ${labels.kind(blocked(kind.code)?.blockingOfferKind ?? '')}` : labels.kind(kind.code),
      disabled: Boolean(blocked(kind.code)),
    })),
    conflict,
    blockedKinds: availability.filter((item) => !item.available),
    offerKind,
    setOfferKind,
    hasProperty: Boolean(property),
    ready,
    busy,
    error,
    submit,
    photos,
  };
};
