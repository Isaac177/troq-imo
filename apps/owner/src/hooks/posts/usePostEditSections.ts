import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { getKindAvailability, updateAd } from '@/services/posts/posts.api';
import { getProduct } from '@/services/product/product.api';
import type { ProductSummary } from '@/types/product/product';
import type { KindAvailability, Post } from '@/types/posts/posts';
import { updateDraftBody, type DraftScope } from '@/hooks/posts/postDraftBody';
import { inheritedHints } from '@/hooks/posts/postInherited';
import { postAssistContext } from '@/hooks/posts/postAssistContext';
import type { PostFieldsView } from '@/hooks/posts/usePostFields';
import { usePostDocumentTypes } from '@/hooks/posts/usePostDocumentTypes';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { usePostPropertyFacts } from '@/hooks/posts/usePostPropertyFacts';
import { usePostStandalone } from '@/hooks/posts/usePostStandalone';
import { useFormAssist } from '@/hooks/properties/useFormAssist';

const STANDALONE_KINDS = ['sale', 'rent_long'];

export type ScopeSource = Pick<Post, 'offerKind' | 'propertyType' | 'neighborhood' | 'addressLine' | 'latitude' | 'longitude' | 'amenities' | 'houseRulesEn' | 'houseRulesFr' | 'petsPolicy' | 'smokingPolicy'>;

type Props = { post: Post; base: ScopeSource; baseKey: string; fields: PostFieldsView; onChanged: () => Promise<void> };

export const usePostEditSections = ({ post, base, baseKey, fields, onChanged }: Props) => {
  const labels = usePostLabels();
  const { t: tEditor, i18n } = useTranslation('ownerPostEditor');
  const editorT = tEditor as unknown as (key: string) => string;
  const { client } = useSession();
  const [product, setProduct] = useState<ProductSummary | null>(null);
  const [offerKind, setOfferKind] = useState(base.offerKind);
  const [availability, setAvailability] = useState<KindAvailability[]>([]);
  const [loadedKey, setLoadedKey] = useState('');
  const baseline = useRef('');
  const standalone = usePostStandalone(product?.propertyTypes ?? []);
  const { property, amenityNames } = usePostPropertyFacts(post.propertyId, i18n.language);
  const documents = usePostDocumentTypes(fields.values.documentType);
  const isStandalone = !post.propertyId;
  const key = `${post.id}:${post.version}:${baseKey}`;

  useEffect(() => {
    let active = true;
    void getProduct(client).then((value) => {
      if (active) setProduct(value);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client]);

  useEffect(() => {
    if (!post.propertyId) return;
    let active = true;
    void getKindAvailability(client, post.ownerId, post.propertyId).then((result) => {
      if (active) setAvailability(result.data ?? []);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, post.ownerId, post.propertyId, post.version]);

  useEffect(() => {
    setOfferKind(base.offerKind);
    if (isStandalone) standalone.hydrate(base);
    setLoadedKey(key);
  }, [key]);

  const snapshot = () => JSON.stringify([fields.values, offerKind, standalone.body]);
  useEffect(() => {
    if (loadedKey === key) baseline.current = snapshot();
  }, [loadedKey, key]);

  const propertyCode = post.propertyType || property?.propertyType || '';
  const propertyType = isStandalone ? standalone.selected : product?.propertyTypes.find((item) => item.code === propertyCode) ?? null;
  const kinds = (product?.offerKinds ?? []).filter((kind) => {
    if (isStandalone) return STANDALONE_KINDS.includes(kind.code) && (!propertyType || propertyType.offerKinds.includes(kind.code));
    return !propertyType || propertyType.offerKinds.includes(kind.code);
  });
  const blocked = (code: string) => (isStandalone ? null : availability.find((item) => item.offerKind === code && !item.available) ?? null);
  const visible = (field: string) => Boolean(propertyType?.fields.includes(field));

  const scope: DraftScope = { standalone: isStandalone, propertyId: post.propertyId ?? '', offerKind, fallbackKind: post.offerKind, features: standalone.body };
  const buildUpdate = () => updateDraftBody(fields.values, scope, { propertyId: post.propertyId ?? null, offerKind: base.offerKind });
  const dirty = loadedKey === key && snapshot() !== baseline.current;

  const documentLabel = (code: string) => documents.options.find((item) => item.value === code)?.label ?? code;
  const typeName = propertyType ? (i18n.language.startsWith('fr') ? propertyType.nameFr || propertyType.nameEn : propertyType.nameEn || propertyType.nameFr) : '';
  const amenityLabels = standalone.profile.values.amenities.map((code) => amenityNames[code] ?? code);

  const assist = useFormAssist({
    values: {
      titleEn: fields.values.titleEn,
      titleFr: fields.values.titleFr,
      descriptionEn: fields.values.descriptionEn,
      descriptionFr: fields.values.descriptionFr,
      houseRulesEn: standalone.profile.values.houseRulesEn,
      houseRulesFr: standalone.profile.values.houseRulesFr,
      neighborhood: standalone.profile.values.neighborhood,
      addressLine: standalone.profile.values.addressLine,
    },
    apply: (field, value) => {
      const setters: Record<string, (next: string) => void> = {
        titleEn: fields.set('titleEn'), titleFr: fields.set('titleFr'),
        descriptionEn: fields.set('descriptionEn'), descriptionFr: fields.set('descriptionFr'),
        houseRulesEn: standalone.profile.set('houseRulesEn'), houseRulesFr: standalone.profile.set('houseRulesFr'),
      };
      setters[field]?.(value);
    },
    ownerId: post.ownerId,
    getOfferId: () => post.id,
    context: postAssistContext({
      values: fields.values,
      language: labels.language,
      offerKind: labels.kind(offerKind),
      propertyType: typeName,
      documentType: documentLabel(fields.values.documentType),
      priceOnRequest: labels.translate('priceOnRequest'),
      pets: standalone.profile.values.petsPolicy ? labels.translate(`petsOptions.${standalone.profile.values.petsPolicy}`) : '',
      smoking: standalone.profile.values.smokingPolicy ? labels.translate(`smokingOptions.${standalone.profile.values.smokingPolicy}`) : '',
      amenities: amenityLabels,
      neighborhood: isStandalone ? standalone.profile.values.neighborhood : property?.neighborhood ?? '',
      addressLine: standalone.profile.values.addressLine,
      houseRulesEn: standalone.profile.values.houseRulesEn,
      houseRulesFr: standalone.profile.values.houseRulesFr,
    }),
    hasPhotos: post.photoCount > 0,
    flush: async () => {
      if (!dirty) return;
      const result = await updateAd(client, post.ownerId, post.id, { ...buildUpdate(), expectedVersion: post.version });
      if (!result.error) await onChanged();
    },
  });

  return {
    standalone,
    isStandalone,
    property,
    propertyName: labels.propertyName(post),
    offerKind,
    setOfferKind,
    kindOptions: kinds.map((kind) => ({
      value: kind.code,
      label: blocked(kind.code) ? `${labels.kind(kind.code)} - ${labels.kind(blocked(kind.code)?.blockingOfferKind ?? '')}` : labels.kind(kind.code),
      disabled: Boolean(blocked(kind.code)),
    })),
    visible,
    documentOptions: documents.options,
    documentPlaceholder: documents.placeholder,
    inherited: property ? inheritedHints(fields.values, property, i18n.language, editorT('fromProperty'), documentLabel) : {},
    hints: {
      titleEn: assist.hintFor('titleEn'),
      titleFr: assist.hintFor('titleFr'),
      descriptionEn: assist.hintFor('descriptionEn'),
      descriptionFr: assist.hintFor('descriptionFr'),
    },
    ruleHints: { en: assist.hintFor('houseRulesEn'), fr: assist.hintFor('houseRulesFr') },
    rulesRefine: assist.refineBox('rules'),
    descriptionRefine: assist.refineBox('description'),
    assistMessage: assist.message,
    refineLabels: { label: editorT('refineLabel'), placeholder: editorT('refinePlaceholder'), submitLabel: editorT('refineSubmit') },
    buildUpdate,
    dirty,
    editor: editorT,
  };
};

export type PostEditSectionsView = ReturnType<typeof usePostEditSections>;
