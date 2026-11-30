import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useFieldEvidence } from '@/hooks/assistant/useFieldEvidence';
import { useProduct } from '@/hooks/layout/useProduct';
import { useFormAssist } from '@/hooks/properties/useFormAssist';
import { usePropertyTypeFields } from '@/hooks/properties/usePropertyTypeFields';
import { usePropertyProfileFields, profileFrom } from '@/hooks/properties/usePropertyProfileFields';
import { useAmenities } from '@/hooks/properties/useAmenities';
import { submitRevision, updateRevision } from '@/services/properties/properties.api';
import type { ListingContent, Revision } from '@/services/properties/properties.api';

const KNOWN_ERRORS = ['REVISION_NOT_FOUND', 'REVISION_ALREADY_OPEN', 'LISTING_NOT_READY', 'LISTING_STATUS_INVALID', 'LISTING_VERSION_CONFLICT', 'LISTING_ARCHIVED', 'CHECK_IN_WINDOW_INVALID', 'AGREEMENT_REQUIRED', 'FORBIDDEN'];

export const useRevisionEditor = (propertyId: string | null, revision: Revision | null, onSaved: (next: Revision) => void, onSubmitted: () => void) => {
  const { t } = useTranslation('owner');
  const translate = t as unknown as (key: string) => string;
  const { t: posts } = useTranslation('ownerPosts');
  const postsText = posts as unknown as (key: string) => string;
  const { client, city } = useSession();
  const typeFields = usePropertyTypeFields(false);
  const profile = usePropertyProfileFields();
  const amenities = useAmenities(profile.values.amenities, profile.setAmenities);
  const { stays } = useProduct();
  const badges = useFieldEvidence('property', propertyId);
  const [nameEn, setNameEn] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionFr, setDescriptionFr] = useState('');
  const assist = useFormAssist({
    values: { nameEn, nameFr, descriptionEn, descriptionFr, houseRulesEn: profile.values.houseRulesEn, houseRulesFr: profile.values.houseRulesFr },
    apply: (field, value) => {
      const setters: Record<string, (next: string) => void> = { nameEn: setNameEn, nameFr: setNameFr, descriptionEn: setDescriptionEn, descriptionFr: setDescriptionFr, houseRulesEn: profile.set('houseRulesEn'), houseRulesFr: profile.set('houseRulesFr') };
      setters[field]?.(value);
    },
    propertyId,
    hasPhotos: true,
  });
  const [checkInFrom, setCheckInFrom] = useState('');
  const [checkInUntil, setCheckInUntil] = useState('');
  const [checkOutBy, setCheckOutBy] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blockers, setBlockers] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const message = (code: string | null) => (code && KNOWN_ERRORS.includes(code) ? translate(`revisionErrors.${code}`) : translate('revisionErrors.generic'));

  useEffect(() => {
    setError(null);
    setBlockers([]);
    setNotice(null);
    if (!revision) return;
    const content = revision.content;
    typeFields.reset(content);
    profile.reset(profileFrom(content));
    setNameEn(content.nameEn);
    setNameFr(content.nameFr);
    setDescriptionEn(content.descriptionEn);
    setDescriptionFr(content.descriptionFr);
    setCheckInFrom(content.checkInFrom ?? '');
    setCheckInUntil(content.checkInUntil ?? '');
    setCheckOutBy(content.checkOutBy ?? '');
  }, [revision]);

  const content = (): ListingContent => ({
    ...revision?.content,
    ...typeFields.body,
    ...profile.body,
    nameEn, nameFr, descriptionEn, descriptionFr,
    checkInFrom: checkInFrom.trim() || null,
    checkInUntil: checkInUntil.trim() || null,
    checkOutBy: checkOutBy.trim() || null,
  });

  const save = async (): Promise<Revision | null> => {
    if (!propertyId || !revision || !typeFields.ready) return null;
    const result = await updateRevision(client, propertyId, revision.id, revision.version, content());
    if (result.error || !result.data) {
      setError(typeFields.errorFor(result.error) || message(result.error));
      setBlockers(result.blockers);
      return null;
    }
    onSaved(result.data);
    return result.data;
  };

  const saveDraft = async () => {
    setBusy(true);
    setError(null);
    setBlockers([]);
    const saved = await save();
    setBusy(false);
    if (saved) setNotice(translate('revisionSaved'));
  };

  const saveAndSubmit = async () => {
    if (!propertyId || !revision) return;
    setBusy(true);
    setError(null);
    setBlockers([]);
    const saved = await save();
    if (!saved) {
      setBusy(false);
      return;
    }
    const result = await submitRevision(client, propertyId, saved.id, saved.version);
    setBusy(false);
    if (result.error || !result.data) {
      setError(message(result.error));
      setBlockers(result.blockers);
      return;
    }
    setNotice(translate('revisionSubmitted'));
    onSubmitted();
  };

  return {
    typeFields, profile, amenities, city, stays, badges,
    assist, nameEn, setNameEn, nameFr, setNameFr, descriptionEn, setDescriptionEn, descriptionFr, setDescriptionFr,
    checkInFrom, setCheckInFrom, checkInUntil, setCheckInUntil, checkOutBy, setCheckOutBy,
    busy, error, blockers, notice, saveDraft, saveAndSubmit,
    blockerLabels: blockers.map((code) => {
      const key = `blockerLabels.${code}`;
      const label = translate(key);
      return label === key ? code : label;
    }),
    labels: {
      saveDraft: translate('revisionSaveDraft'), saveAndSubmit: translate('saveAndSubmit'), blockers: translate('revisionBlockers'),
      close: translate('close'), nameEn: translate('revisionFields.nameEn'), nameFr: translate('revisionFields.nameFr'),
      descriptionEn: translate('revisionFields.descriptionEn'), descriptionFr: translate('revisionFields.descriptionFr'),
      checkInFrom: translate('revisionFields.checkInFrom'), checkInUntil: translate('revisionFields.checkInUntil'),
      checkOutBy: translate('revisionFields.checkOutBy'),
      sectionFacts: postsText('sectionFacts'), sectionLocation: postsText('sectionLocation'), sectionAmenities: postsText('sectionAmenities'),
      sectionDescriptions: postsText('sectionDescriptions'), sectionContact: postsText('sectionContact'),
      city: postsText('city'), neighborhood: postsText('neighborhood'), addressLine: postsText('addressLine'), locationPrivacy: postsText('locationPrivacy'),
      approximateMap: postsText('approximateMap'), mapHint: postsText('mapHint'), useCurrentLocation: postsText('useCurrentLocation'),
      locationDenied: postsText('locationDenied'), latitude: postsText('latitude'), longitude: postsText('longitude'),
      houseRulesEn: postsText('houseRulesEn'), houseRulesFr: postsText('houseRulesFr'), petsPolicy: postsText('petsPolicy'),
      smokingPolicy: postsText('smokingPolicy'), guestContactPhone: postsText('guestContactPhone'), guestContactEmail: postsText('guestContactEmail'),
      contactPrivacy: postsText('contactPrivacy'), invalidEmail: postsText('invalidEmail'),
      petsOptions: ['NOT_ALLOWED', 'ALLOWED', 'ON_REQUEST'].map((value) => ({ value, label: translate(`policies.${value}`) })),
      smokingOptions: ['NOT_ALLOWED', 'ALLOWED'].map((value) => ({ value, label: translate(`policies.${value}`) })),
    },
  };
};

export type RevisionEditorView = ReturnType<typeof useRevisionEditor>;
