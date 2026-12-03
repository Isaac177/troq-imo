import { useCallback, useEffect, useMemo, useState } from 'react';
import { useCategorySchema, useCategoryTree, usePriceModelForm, useSchemaForm } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { AttributeValues, ListingPrice, RegionItem } from '@mungini/types';
import { fetchCategorySchema, fetchCategoryTree, fetchRegions } from '@/services/host/schema.api';
import type { HostPostCreateBody as PostCreateBody, HostPostUpdateBody as PostUpdateBody } from '@/types/host/posts';
import type { ListingSeed } from '@/types/host/listingForm';
import { priceBody, priceFromView } from '@/utils/host/listingPrice';

type Props = { seed: ListingSeed };

type Parts = Omit<ListingSeed, 'price'> & { price: ListingPrice | null };

const fingerprint = (parts: Parts): string => JSON.stringify(parts);

const seedParts = (seed: ListingSeed): Parts => ({ ...seed, price: priceFromView(seed.price) });

export const useListingForm = ({ seed }: Props) => {
  const { client, city } = useSession();
  const { i18n } = useTranslation();
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const fetchTree = useMemo(() => fetchCategoryTree(client, language), [client, language]);
  const fetchSchema = useMemo(() => fetchCategorySchema(client, language), [client, language]);
  const tree = useCategoryTree({ fetchTree, city });
  const [categoryId, setCategoryId] = useState(seed.categoryId);
  const catalog = useCategorySchema({ fetchSchema, categoryId: categoryId || null, city });
  const [listingType, setListingType] = useState(seed.listingType);
  const [sourceLocale, setSourceLocale] = useState(seed.sourceLocale);
  const [title, setTitle] = useState(seed.title);
  const [description, setDescription] = useState(seed.description);
  const [regionId, setRegionId] = useState(seed.regionId);
  const [hideAddress, setHideAddress] = useState(seed.hideAddress);
  const [hidePhone, setHidePhone] = useState(seed.hidePhone);
  const [regions, setRegions] = useState<RegionItem[]>([]);
  const [baseline, setBaseline] = useState(() => fingerprint(seedParts(seed)));
  const price = usePriceModelForm({ rules: catalog.rules, initial: priceFromView(seed.price) });
  const attributes = useSchemaForm({ schema: catalog.schema, initialValues: seed.attributes });

  useEffect(() => {
    let active = true;
    void fetchRegions(client, city, language).then((items) => active && setRegions(items)).catch(() => active && setRegions([]));
    return () => { active = false; };
  }, [client, city, language]);

  useEffect(() => {
    const allowed = catalog.rules?.listingTypes ?? [];
    if (allowed.length === 0) return;
    if (!allowed.includes(listingType as (typeof allowed)[number])) setListingType(allowed.length === 1 ? (allowed[0] ?? '') : '');
  }, [catalog.rules]);

  const snapshot = fingerprint({
    categoryId, listingType, sourceLocale, title, description, regionId, hideAddress, hidePhone, price: price.price, attributes: attributes.toPayload(),
  });

  const reset = useCallback((next: ListingSeed) => {
    setCategoryId(next.categoryId);
    setListingType(next.listingType);
    setSourceLocale(next.sourceLocale);
    setTitle(next.title);
    setDescription(next.description);
    setRegionId(next.regionId);
    setHideAddress(next.hideAddress);
    setHidePhone(next.hidePhone);
    price.reset(priceFromView(next.price));
    attributes.reset(next.attributes);
    setBaseline(fingerprint(seedParts(next)));
  }, [price.reset, attributes.reset]);

  const selectCategory = (id: string) => {
    setCategoryId(id);
    attributes.reset({} as AttributeValues);
    price.reset(null);
  };

  const body = (): Omit<PostUpdateBody, 'expectedVersion'> => ({
    categoryId: categoryId || undefined,
    listingType: listingType || undefined,
    sourceLocale,
    title,
    description,
    regionId: regionId || undefined,
    hideAddress,
    hidePhone,
    price: priceBody(price.price),
    attributes: attributes.toPayload() as unknown as PostUpdateBody['attributes'],
  });

  const createBody = (): PostCreateBody => ({
    categoryId,
    listingType,
    sourceLocale,
    title,
    description,
    regionId: regionId || undefined,
    hideAddress,
    hidePhone,
    price: priceBody(price.price),
    attributes: attributes.toPayload() as unknown as PostCreateBody['attributes'],
  });

  return {
    language,
    tree,
    catalog,
    categoryId,
    selectCategory,
    listingType,
    setListingType,
    sourceLocale,
    setSourceLocale,
    title,
    setTitle,
    description,
    setDescription,
    regionId,
    setRegionId,
    hideAddress,
    setHideAddress,
    hidePhone,
    setHidePhone,
    regions,
    price,
    attributes,
    allowedTypes: catalog.rules?.listingTypes ?? [],
    dirty: snapshot !== baseline,
    ready: categoryId !== '' && listingType !== '' && title.trim() !== '',
    body,
    createBody,
    reset,
  };
};

export type ListingFormView = ReturnType<typeof useListingForm>;
