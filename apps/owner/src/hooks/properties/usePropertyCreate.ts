import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { usePhotoManager } from '@/hooks/media/usePhotoManager';
import { usePropertyTypeFields } from '@/hooks/properties/usePropertyTypeFields';
import { usePropertyProfileFields } from '@/hooks/properties/usePropertyProfileFields';
import { useAmenities } from '@/hooks/properties/useAmenities';
import { clearPropertyDraft, propertyDraftKey, readPropertyDraft, writePropertyDraft } from '@/utils/properties/propertyDraft';
import { addMedia, createProperty, listCities } from '@/services/properties/properties.api';
import { ensureCover } from '@/services/properties/propertyCover.api';

const MAX_PHOTOS = 12;

export const usePropertyCreate = () => {
  const { t } = useTranslation('ownerPropertyCreate');
  const text = t as unknown as (key: string) => string;
  const { t: owner } = useTranslation('owner');
  const ownerText = owner as unknown as (key: string) => string;
  const { t: posts } = useTranslation('ownerPosts');
  const postsText = posts as unknown as (key: string) => string;
  const navigate = useNavigate();
  const { session, client, city } = useSession();
  const owners = session?.owners ?? [];
  const typeFields = usePropertyTypeFields();
  const profile = usePropertyProfileFields();
  const amenities = useAmenities(profile.values.amenities, profile.setAmenities);
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [nameEn, setNameEn] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionFr, setDescriptionFr] = useState('');
  const [timezone, setTimezone] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState(false);
  const createdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!owners.some((item) => item.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    if (!ownerId) return;
    const draft = readPropertyDraft(propertyDraftKey(ownerId));
    if (!draft) return;
    if (typeof draft.nameEn === 'string') setNameEn(draft.nameEn);
    if (typeof draft.nameFr === 'string') setNameFr(draft.nameFr);
    if (typeof draft.descriptionEn === 'string') setDescriptionEn(draft.descriptionEn);
    if (typeof draft.descriptionFr === 'string') setDescriptionFr(draft.descriptionFr);
    if (draft.profile && typeof draft.profile === 'object') profile.reset(draft.profile as never);
    if (draft.facts && typeof draft.facts === 'object') typeFields.reset(draft.facts as never);
    setDraftNotice(true);
  }, [ownerId]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      if (active) setTimezone(data?.data.find((item) => item.code === city)?.timezone ?? '');
    }).catch(() => undefined);
    return () => { active = false; };
  }, [client, city]);

  const photos = usePhotoManager({
    mode: 'deferred',
    maxFiles: MAX_PHOTOS,
    upload: async (payload) => {
      const propertyId = createdRef.current;
      if (!propertyId) return { error: ownerText('photoErrors.generic') };
      try {
        const result = await addMedia(client, propertyId, payload);
        if (result.error || !result.data || result.data.status !== 'READY') return { error: ownerText('photoErrors.generic') };
        return { id: result.data.id, url: null };
      } catch {
        return { error: ownerText('photoErrors.generic') };
      }
    },
    onUploaded: async () => {
      if (createdRef.current) await ensureCover(client, createdRef.current);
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
  const dirty = Boolean(nameEn || nameFr || profile.values.addressLine || descriptionEn || descriptionFr || typeFields.propertyType || photos.total > 0) && !createdId;

  useEffect(() => {
    if (!dirty || !ownerId) return;
    writePropertyDraft(propertyDraftKey(ownerId), {
      nameEn, nameFr, descriptionEn, descriptionFr, profile: profile.values, facts: typeFields.body,
    });
  }, [dirty, ownerId, nameEn, nameFr, descriptionEn, descriptionFr, profile.values, typeFields.body]);

  useEffect(() => {
    if (!dirty) return;
    const guard = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty]);

  const openProperty = (id: string) => navigate(`/properties/${encodeURIComponent(id)}`);

  const uploadPhotos = async (id: string) => {
    if (photos.total === 0) {
      openProperty(id);
      return;
    }
    const complete = await photos.start(id);
    if (complete) openProperty(id);
  };

  const submit = async () => {
    setAttempted(true);
    setFormError(null);
    if (createdRef.current) {
      setBusy(true);
      await uploadPhotos(createdRef.current);
      setBusy(false);
      return;
    }
    if (!valid) return;
    setBusy(true);
    const result = await createProperty(client, { ownerId, nameEn, nameFr, timezone, descriptionEn, descriptionFr, ...profile.body, ...typeFields.body });
    if (result.error || !result.data) {
      setBusy(false);
      const key = `errors.${result.error ?? ''}`;
      const message = text(key);
      setFormError(message === key ? text('errors.generic') : message);
      return;
    }
    clearPropertyDraft(propertyDraftKey(ownerId));
    createdRef.current = result.data.id;
    setCreatedId(result.data.id);
    await uploadPhotos(result.data.id);
    setBusy(false);
  };

  return {
    owners, ownerId, setOwnerId, typeFields, profile, amenities, city, nameEn, setNameEn, nameFr, setNameFr, addressLine: profile.values.addressLine, setAddressLine: profile.set('addressLine'), draftNotice,
    descriptionEn, setDescriptionEn, descriptionFr, setDescriptionFr, timezone, busy, formError, submit,
    photos, createdId, attempted, problems, valid, completeness,
    photosPartial: Boolean(createdId) && !busy && photos.total > 0 && !photos.busy && photos.summary.done < photos.total,
    cancel: () => navigate('/properties'),
    continueToProperty: () => { if (createdId) openProperty(createdId); },
    discardDraft: () => {
      clearPropertyDraft(propertyDraftKey(ownerId));
      setNameEn(''); setNameFr(''); setDescriptionEn(''); setDescriptionFr('');
      profile.reset(); typeFields.reset(null); setDraftNotice(false);
    },
    labels: {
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
      draftRestored: postsText('draftRestored'), requiredField: postsText('requiredField'),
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
