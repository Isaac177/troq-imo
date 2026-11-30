import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { usePhotoManager } from '@/hooks/media/usePhotoManager';
import { useFormAssist } from '@/hooks/properties/useFormAssist';
import { propertyAssistContext } from '@/hooks/properties/propertyAssistContext';
import { usePropertyTypeFields } from '@/hooks/properties/usePropertyTypeFields';
import { usePropertyProfileFields } from '@/hooks/properties/usePropertyProfileFields';
import { useAmenities } from '@/hooks/properties/useAmenities';
import { usePropertyDraft } from '@/hooks/properties/usePropertyDraft';
import { profileFromDraft, textFromDraft } from '@/utils/properties/draftForm';
import { createProperty, listCities } from '@/services/properties/properties.api';
import { addPropertyDraftPhoto, attachPropertyDraft, removePropertyDraftPhoto } from '@/services/properties/propertyDraft.api';
import { ensureCover } from '@/services/properties/propertyCover.api';

const MAX_PHOTOS = 12;

export const usePropertyCreate = () => {
  const { t, i18n } = useTranslation('ownerPropertyCreate');
  const { t: editor } = useTranslation('ownerPostEditor');
  const editorText = editor as unknown as (key: string) => string;
  const text = t as unknown as (key: string) => string;
  const { t: owner } = useTranslation('owner');
  const ownerText = owner as unknown as (key: string) => string;
  const { t: posts } = useTranslation('ownerPosts');
  const postsText = posts as unknown as (key: string) => string;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { session, client, city } = useSession();
  const owners = session?.owners ?? [];
  const typeFields = usePropertyTypeFields();
  const profile = usePropertyProfileFields();
  const amenities = useAmenities(profile.values.amenities, profile.setAmenities);
  const requestedOwner = params.get('owner');
  const [ownerId, setOwnerId] = useState(owners.some((item) => item.ownerId === requestedOwner) ? requestedOwner ?? '' : owners[0]?.ownerId ?? '');
  const [nameEn, setNameEn] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionFr, setDescriptionFr] = useState('');
  const [timezone, setTimezone] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [photosPartial, setPhotosPartial] = useState(false);
  const createdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!owners.some((item) => item.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      if (active) setTimezone(data?.data.find((item) => item.code === city)?.timezone ?? '');
    }).catch(() => undefined);
    return () => { active = false; };
  }, [client, city]);

  const draftForm = { nameEn, nameFr, descriptionEn, descriptionFr, ...profile.values, ...typeFields.body };
  const hasContent = Object.values(draftForm).some((value) => (typeof value === 'string' ? value.trim() !== '' && !/^\+\d{1,4}$/.test(value.trim()) : Array.isArray(value) ? value.length > 0 : value !== null && value !== undefined && value !== false));
  const resetFields = () => {
    setNameEn(''); setNameFr(''); setDescriptionEn(''); setDescriptionFr('');
    profile.reset(); typeFields.reset(null);
  };
  const draft = usePropertyDraft({
    ownerId,
    paramId: params.get('draft'),
    form: draftForm,
    hasContent,
    onRestore: (form, draftOwner) => {
      setOwnerId(draftOwner);
      setNameEn(textFromDraft(form, 'nameEn')); setNameFr(textFromDraft(form, 'nameFr'));
      setDescriptionEn(textFromDraft(form, 'descriptionEn')); setDescriptionFr(textFromDraft(form, 'descriptionFr'));
      profile.reset(profileFromDraft(form));
      typeFields.reset(form as never);
    },
    onReset: resetFields,
    onIdChange: (id) => setParams(id ? { draft: id } : {}, { replace: true }),
  });
  const photos = usePhotoManager({
    mode: 'immediate',
    maxFiles: MAX_PHOTOS,
    targetId: ownerId,
    stored: draft.photos.map((photo, index) => ({ id: photo.id, url: photo.url ?? null, fileName: photo.fileName, sizeBytes: photo.sizeBytes, altEn: '', altFr: '', isCover: index === 0 })),
    upload: async (payload) => {
      const draftId = await draft.ensure();
      if (!draftId) return { error: ownerText('photoErrors.generic') };
      const result = await addPropertyDraftPhoto(client, draftId, payload);
      if (result.error || !result.data) return { error: ownerText('photoErrors.generic') };
      return { id: result.data.id, url: result.data.url ?? null };
    },
    onUploaded: draft.refreshPhotos,
    onRemoveStored: async (id) => {
      const result = await removePropertyDraftPhoto(client, id);
      if (!result.error) draft.setPhotos((current) => current.filter((photo) => photo.id !== id));
      return result.error;
    },
  });

  const typeMissing = typeFields.propertyTypeRequired;
  const documentMissing = typeFields.documentRequired && !typeFields.documentType;
  const problems = {
    nameEn: !nameEn.trim(), nameFr: !nameFr.trim(), addressLine: !profile.values.addressLine.trim(), type: typeMissing, document: documentMissing, email: !profile.emailValid,
  };
  const valid = !Object.values(problems).some(Boolean) && Boolean(ownerId && timezone) && typeFields.ready;
  const checks = [
    ['propertyType', 'facts', Boolean(typeFields.propertyType)],
    ['areaOrPlot', 'facts', Boolean(typeFields.body.areaSqm || typeFields.body.plotAreaSqm)],
    ['documentType', 'facts', Boolean(typeFields.body.documentType)],
    ['neighborhood', 'location', Boolean(profile.values.neighborhood.trim())],
    ['addressLine', 'location', Boolean(profile.values.addressLine.trim())],
    ['coordinates', 'location', Boolean(profile.values.latitude && profile.values.longitude)],
    ['amenities', 'amenities', profile.values.amenities.length >= 3],
    ['descriptionEn', 'descriptions', Boolean(descriptionEn.trim())],
    ['descriptionFr', 'descriptions', Boolean(descriptionFr.trim())],
    ['photos', 'photos', photos.total > 0],
    ['guestContactPhone', 'contact', Boolean(profile.values.guestContactPhone.trim())],
    ['guestContactEmail', 'contact', Boolean(profile.values.guestContactEmail.trim()) && profile.emailValid],
    ['houseRules', 'rules', Boolean(profile.values.houseRulesEn.trim() || profile.values.houseRulesFr.trim())],
    ['petsPolicy', 'rules', Boolean(profile.values.petsPolicy)],
    ['smokingPolicy', 'rules', Boolean(profile.values.smokingPolicy)],
  ] as const;
  const missing = checks.filter(([, , present]) => !present).map(([key, section]) => ({ key, section }));
  const completeness = { percentage: Math.round(((checks.length - missing.length) * 100) / checks.length), missing };
  const assist = useFormAssist({
    values: { nameEn, nameFr, descriptionEn, descriptionFr, neighborhood: profile.values.neighborhood, addressLine: profile.values.addressLine, houseRulesEn: profile.values.houseRulesEn, houseRulesFr: profile.values.houseRulesFr },
    apply: (field, value) => {
      const setters: Record<string, (next: string) => void> = { nameEn: setNameEn, nameFr: setNameFr, descriptionEn: setDescriptionEn, descriptionFr: setDescriptionFr, houseRulesEn: profile.set('houseRulesEn'), houseRulesFr: profile.set('houseRulesFr') };
      setters[field]?.(value);
    },
    ownerId,
    context: propertyAssistContext({
      language: i18n.language,
      nameEn,
      nameFr,
      propertyType: typeFields.options.find((option) => option.value === typeFields.propertyType)?.label ?? '',
      documentType: typeFields.documentOptions.find((option) => option.value === typeFields.documentType)?.label ?? '',
      areaSqm: typeFields.body.areaSqm,
      plotAreaSqm: typeFields.body.plotAreaSqm,
      bedrooms: typeFields.body.bedrooms,
      bathrooms: typeFields.body.bathrooms,
      rooms: typeFields.body.rooms,
      amenities: amenities.items.filter((item) => profile.values.amenities.includes(item.code)).map((item) => item.name),
      pets: profile.values.petsPolicy ? ownerText(`policies.${profile.values.petsPolicy}`) : '',
      smoking: profile.values.smokingPolicy ? ownerText(`policies.${profile.values.smokingPolicy}`) : '',
      neighborhood: profile.values.neighborhood,
      addressLine: profile.values.addressLine,
      houseRulesEn: profile.values.houseRulesEn,
      houseRulesFr: profile.values.houseRulesFr,
    }),
    getDraftId: draft.getDraftId,
    flush: draft.flush,
    hasPhotos: draft.photos.length > 0,
  });

  useEffect(() => {
    if (draft.state !== 'saving' && draft.state !== 'failed') return;
    const guard = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [draft.state]);

  const openProperty = (id: string) => navigate(`/properties/${encodeURIComponent(id)}`);

  const moveDraftPhotos = async (id: string) => {
    const draftId = draft.getDraftId();
    if (!draftId || draft.photos.length === 0) {
      await draft.discard();
      openProperty(id);
      return;
    }
    const result = await attachPropertyDraft(client, draftId, id);
    if (result.error) {
      setPhotosPartial(true);
      return;
    }
    setPhotosPartial(false);
    draft.forget();
    await ensureCover(client, id);
    openProperty(id);
  };

  const submit = async () => {
    setAttempted(true);
    setFormError(null);
    if (createdRef.current) {
      setBusy(true);
      await moveDraftPhotos(createdRef.current);
      setBusy(false);
      return;
    }
    if (!valid) return;
    setBusy(true);
    await draft.flush();
    const result = await createProperty(client, { ownerId, nameEn, nameFr, timezone, descriptionEn, descriptionFr, ...profile.body, ...typeFields.body });
    if (result.error || !result.data) {
      setBusy(false);
      const key = `errors.${result.error ?? ''}`;
      const message = text(key);
      setFormError(message === key ? text('errors.generic') : message);
      return;
    }
    createdRef.current = result.data.id;
    setCreatedId(result.data.id);
    await moveDraftPhotos(result.data.id);
    setBusy(false);
  };

  return {
    owners, ownerId, setOwnerId, typeFields, profile, amenities, city, nameEn, setNameEn, nameFr, setNameFr, addressLine: profile.values.addressLine, setAddressLine: profile.set('addressLine'), draftNotice: draft.restored,
    descriptionEn, setDescriptionEn, descriptionFr, setDescriptionFr, timezone, busy, formError, submit,
    photos, assist, createdId, attempted, problems, valid, completeness,
    photosPartial, draftState: draft.state,
    cancel: () => navigate('/properties'),
    continueToProperty: () => { if (createdId) openProperty(createdId); },
    discardDraft: () => {
      void draft.discard();
      resetFields();
    },
    draftId: draft.draftId,
    refineLabels: { label: editorText('refineLabel'), placeholder: editorText('refinePlaceholder'), submitLabel: editorText('refineSubmit') },
    labels: {
      sectionWriting: editorText('sectionWriting'),
      title: text('title'), subtitle: text('subtitle'), requiredNote: text('requiredNote'),
      sectionType: text('sectionType'), sectionIdentity: text('sectionIdentity'), sectionDescriptions: text('sectionDescriptions'), sectionPhotos: text('sectionPhotos'),
      owner: text('owner'), nameEn: text('nameEn'), nameFr: text('nameFr'), address: text('address'), timezone: text('timezone'),
      descriptionEn: text('descriptionEn'), descriptionFr: text('descriptionFr'),
      create: text('create'), creating: text('creating'), cancel: text('cancel'), openProperty: text('openProperty'), retryPhotos: text('retryPhotos'),
      createdPartial: text('createdPartial'), required: text('required'), typeRequired: text('typeRequired'), documentRequired: text('documentRequired'),
      photosIntro: text('photosIntro'), photosLimit: text('photosLimit'), choosePhotos: text('choosePhotos'), photoCount: text('photoCount'),
      removePhoto: text('removePhoto'), altEn: text('altEn'), altFr: text('altFr'),
      statusPending: text('statusPending'), statusUploading: text('statusUploading'), statusDone: text('statusDone'), statusFailed: text('statusFailed'),
      sectionLocation: postsText('sectionLocation'), sectionAmenities: postsText('sectionAmenities'), sectionContact: postsText('sectionContact'),
      completeness: postsText('completeness'), completenessMissing: postsText('completenessMissing'), discardDraft: postsText('discardDraft'),
      draftRestored: postsText('draftRestored'), draftSaving: postsText('draftSaving'), draftSaved: postsText('draftSaved'), draftFailed: postsText('draftFailed'), requiredField: postsText('requiredField'),
      city: postsText('city'), neighborhood: postsText('neighborhood'), addressLine: postsText('addressLine'), locationPrivacy: postsText('locationPrivacy'),
      approximateMap: postsText('approximateMap'), mapHint: postsText('mapHint'), useCurrentLocation: postsText('useCurrentLocation'),
      locationDenied: postsText('locationDenied'), latitude: postsText('latitude'), longitude: postsText('longitude'),
      houseRulesEn: postsText('houseRulesEn'), houseRulesFr: postsText('houseRulesFr'), petsPolicy: postsText('petsPolicy'),
      smokingPolicy: postsText('smokingPolicy'), guestContactPhone: postsText('guestContactPhone'), guestContactEmail: postsText('guestContactEmail'),
      contactPrivacy: postsText('contactPrivacy'), invalidEmail: postsText('invalidEmail'),
      petsOptions: ['NOT_ALLOWED', 'ALLOWED', 'ON_REQUEST'].map((value) => ({ value, label: ownerText(`policies.${value}`) })),
      smokingOptions: ['NOT_ALLOWED', 'ALLOWED'].map((value) => ({ value, label: ownerText(`policies.${value}`) })),
      completenessSections: { facts: postsText('sectionFacts'), location: postsText('sectionLocation'), amenities: postsText('sectionAmenities'), descriptions: postsText('sectionDescriptions'), photos: postsText('sectionPhotos'), contact: postsText('sectionContact'), rules: postsText('sectionRules') },
      completenessItems: Object.fromEntries(['propertyType','areaOrPlot','documentType','neighborhood','addressLine','coordinates','amenities','descriptionEn','descriptionFr','photos','guestContactPhone','guestContactEmail','houseRules','petsPolicy','smokingPolicy'].map((key) => [key, postsText(key)])),
    },
  };
};

export type PropertyCreateView = ReturnType<typeof usePropertyCreate>;
