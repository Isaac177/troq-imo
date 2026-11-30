import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { PropertyView } from '@/services/owner/owner.api';
import { getKindAvailability } from '@/services/posts/posts.api';
import { getProperty } from '@/services/properties/propertyDetail.api';
import { getProduct } from '@/services/product/product.api';
import type { ProductSummary } from '@/types/product/product';
import type { KindAvailability, Post } from '@/types/posts/posts';
import { EMPTY_FIELDS, fieldsFromAd, usePostFields } from '@/hooks/posts/usePostFields';
import { usePostLabels } from '@/hooks/posts/usePostLabels';
import { usePostDocumentTypes } from '@/hooks/posts/usePostDocumentTypes';
import { usePostPropertyOptions } from '@/hooks/posts/usePostPropertyOptions';
import { inheritedHints } from '@/hooks/posts/postInherited';
import { usePostStandalone } from '@/hooks/posts/usePostStandalone';
import { postAssistContext } from '@/hooks/posts/postAssistContext';
import { usePostCreateDraft } from '@/hooks/posts/usePostCreateDraft';
import { useFormAssist } from '@/hooks/properties/useFormAssist';

export type PostScope = 'property' | 'standalone';
const STANDALONE_KINDS = ['sale', 'rent_long'];

type Props = {
  open: boolean;
  ownerId: string;
  presetPropertyId?: string;
  draftParam: string | null;
  onDraftChange: (id: string | null) => void;
  onOwnerChange: (ownerId: string) => void;
  onCreated: (post: Post) => void;
};

export const usePostCreate = ({ open, ownerId, presetPropertyId, draftParam, onDraftChange, onOwnerChange, onCreated }: Props) => {
  const labels = usePostLabels();
  const { t: tEditor, i18n } = useTranslation('ownerPostEditor');
  const editorT = tEditor as unknown as (key: string) => string;
  const { client, city } = useSession();
  const fields = usePostFields(EMPTY_FIELDS);
  const [product, setProduct] = useState<ProductSummary | null>(null);
  const [scope, setScope] = useState<PostScope>('property');
  const [propertyId, setPropertyId] = useState('');
  const [presetProperty, setPresetProperty] = useState<PropertyView | null>(null);
  const [offerKind, setOfferKind] = useState('');
  const [availability, setAvailability] = useState<KindAvailability[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const options = usePostPropertyOptions(open, ownerId, presetProperty);
  const property = options.all.find((item) => item.id === propertyId) ?? null;
  const documents = usePostDocumentTypes(fields.values.documentType);
  const standalone = usePostStandalone(product?.propertyTypes ?? []);
  const isStandalone = scope === 'standalone' && !presetPropertyId;

  useEffect(() => {
    if (!open) return;
    setScope('property');
    standalone.reset();
    setPropertyId(presetPropertyId ?? '');
    setPresetProperty(null);
    setOfferKind('');
    setAvailability([]);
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

  const propertyType = isStandalone
    ? standalone.selected
    : product?.propertyTypes.find((item) => item.code === property?.propertyType) ?? null;
  const kinds = (product?.offerKinds ?? []).filter((kind) => {
    if (isStandalone) return STANDALONE_KINDS.includes(kind.code) && (!propertyType || propertyType.offerKinds.includes(kind.code));
    return !property || propertyType?.offerKinds.includes(kind.code);
  });
  const kindCodes = kinds.map((kind) => kind.code).join(',');
  const blocked = (code: string) => (isStandalone ? null : availability.find((item) => item.offerKind === code && !item.available) ?? null);
  const conflict = blocked(offerKind);
  const visible = (field: string) => Boolean(propertyType?.fields.includes(field));
  const missingRequired = (propertyType?.requiredFields ?? []).some((field) => {
    const key = field as keyof typeof fields.values;
    return String(fields.values[key] ?? '').trim() === '';
  });
  const scopeReady = isStandalone ? standalone.ready : Boolean(propertyId);
  const ready = Boolean(scopeReady && offerKind && fields.values.titleEn.trim() && fields.values.titleFr.trim() && (fields.values.priceOnRequest || fields.values.price.trim()) && !missingRequired);

  useEffect(() => {
    if (product && offerKind && !kindCodes.split(',').includes(offerKind)) setOfferKind('');
  }, [product, kindCodes, offerKind]);

  useEffect(() => {
    if (offerKind && blocked(offerKind)) setOfferKind('');
  }, [availability, offerKind]);

  const restore = (draft: Post) => {
    onOwnerChange(draft.ownerId);
    fields.reset(fieldsFromAd(draft));
    setOfferKind(draft.offerKind);
    setPropertyId(draft.propertyId ?? '');
    const ownFeatures = draft.standalone && Boolean(draft.propertyType || draft.neighborhood);
    setScope(ownFeatures ? 'standalone' : 'property');
    if (ownFeatures) standalone.hydrate(draft);
    if (draft.propertyId) {
      void getProperty(client, draft.propertyId).then((result) => {
        if (result.data) setPresetProperty(result.data as PropertyView);
      }).catch(() => undefined);
    }
  };
  const { draft, photos } = usePostCreateDraft({
    ownerId, paramId: draftParam, fields, standalone, isStandalone, propertyId, offerKind, fallbackKind: kinds[0]?.code ?? 'sale',
    onRestore: restore, onIdChange: onDraftChange,
  });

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
    ownerId,
    getOfferId: draft.getDraftId,
    context: postAssistContext({
      values: fields.values,
      language: labels.language,
      offerKind: offerKind ? labels.kind(offerKind) : '',
      propertyType: propertyType ? (labels.language.startsWith('fr') ? propertyType.nameFr || propertyType.nameEn : propertyType.nameEn || propertyType.nameFr) : '',
      documentType: documents.options.find((item) => item.value === fields.values.documentType)?.label ?? '',
      priceOnRequest: labels.translate('priceOnRequest'),
      pets: standalone.profile.values.petsPolicy ? labels.translate(`petsOptions.${standalone.profile.values.petsPolicy}`) : '',
      smoking: standalone.profile.values.smokingPolicy ? labels.translate(`smokingOptions.${standalone.profile.values.smokingPolicy}`) : '',
      amenities: standalone.amenities.items.filter((item) => standalone.profile.values.amenities.includes(item.code)).map((item) => item.name),
      neighborhood: isStandalone ? standalone.profile.values.neighborhood : property?.neighborhood ?? '',
      addressLine: standalone.profile.values.addressLine,
      houseRulesEn: standalone.profile.values.houseRulesEn,
      houseRulesFr: standalone.profile.values.houseRulesFr,
    }),
    flush: async () => {
      await draft.flush();
    },
    hasPhotos: photos.photos.total > 0,
  });
  const hints = {
    titleEn: assist.hintFor('titleEn'),
    titleFr: assist.hintFor('titleFr'),
    descriptionEn: assist.hintFor('descriptionEn'),
    descriptionFr: assist.hintFor('descriptionFr'),
  };
  const photosHint = photos.photos.total > 0 ? assist.photosHint() : null;

  const submit = async () => {
    setBusy(true);
    setError(null);
    const saved = await draft.flush();
    setBusy(false);
    if (!saved) {
      setError(labels.error(draft.error));
      return;
    }
    onCreated(saved);
  };

  const discard = async () => {
    setBusy(true);
    await draft.discard();
    setBusy(false);
    standalone.reset();
    fields.reset(EMPTY_FIELDS);
    setOfferKind('');
    setPropertyId(presetPropertyId ?? '');
  };

  const typeName = propertyType ? (i18n.language.startsWith('fr') ? propertyType.nameFr || propertyType.nameEn : propertyType.nameEn || propertyType.nameFr) : '';
  const propertySummary = property && typeName ? editorT('propertySummary').replace('{{type}}', typeName).replace('{{place}}', property.neighborhood) : '';
  const documentLabel = (code: string) => documents.options.find((item) => item.value === code)?.label ?? code;

  return {
    labels,
    fields,
    visible,
    propertyOptions: options.options,
    propertyId,
    choose: setPropertyId,
    search: options.search,
    setSearch: options.setSearch,
    propertyLoading: options.loading,
    documentOptions: documents.options,
    documentPlaceholder: documents.placeholder,
    inherited: property
      ? inheritedHints(fields.values, property, i18n.language, editorT('fromProperty'), documentLabel)
      : {},
    kindOptions: kinds.map((kind) => ({
      value: kind.code,
      label: blocked(kind.code) ? `${labels.kind(kind.code)} - ${labels.kind(blocked(kind.code)?.blockingOfferKind ?? '')}` : labels.kind(kind.code),
      disabled: Boolean(blocked(kind.code)),
    })),
    conflict,
    blockedKinds: isStandalone ? [] : availability.filter((item) => !item.available),
    offerKind,
    setOfferKind,
    hasProperty: Boolean(property),
    scope: isStandalone ? 'standalone' as PostScope : 'property' as PostScope,
    setScope,
    scopeLocked: Boolean(presetPropertyId),
    standalone,
    city,
    property,
    propertySummary,
    editor: editorT,
    ready,
    busy,
    error,
    submit,
    photos: photos.photos,
    photosView: photos,
    hints,
    photosHint,
    assistMessage: assist.message,
    descriptionRefine: assist.refineBox('description'),
    ruleHints: { en: assist.hintFor('houseRulesEn'), fr: assist.hintFor('houseRulesFr') },
    rulesRefine: assist.refineBox('rules'),
    refineLabels: { label: editorT('refineLabel'), placeholder: editorT('refinePlaceholder'), submitLabel: editorT('refineSubmit') },
    sectionWriting: editorT('sectionWriting'),
    draft,
    discard,
  };
};
