import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useBatchUpload } from '@/hooks/media/useBatchUpload';
import { useFilePreviews } from '@/hooks/media/useFilePreviews';
import { usePropertyTypeFields } from '@/hooks/properties/usePropertyTypeFields';
import { addMedia, createProperty, listCities } from '@/services/properties/properties.api';
import { ensureCover } from '@/services/properties/propertyCover.api';
import { MAX_IMAGE_BYTES } from '@/utils/media/readBase64';

const MAX_PHOTOS = 12;
const PHOTO_ERRORS = ['MEDIA_CONTENT_INVALID', 'MEDIA_MIME_TYPE_INVALID', 'MEDIA_ALT_TEXT_TOO_LONG', 'FORBIDDEN'];

export const usePropertyCreate = () => {
  const { t } = useTranslation('ownerPropertyCreate');
  const text = t as unknown as (key: string) => string;
  const { t: owner } = useTranslation('owner');
  const ownerText = owner as unknown as (key: string) => string;
  const navigate = useNavigate();
  const { session, client, city } = useSession();
  const owners = session?.owners ?? [];
  const typeFields = usePropertyTypeFields();
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [nameEn, setNameEn] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionFr, setDescriptionFr] = useState('');
  const [timezone, setTimezone] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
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

  const photoMessage = (code: string | null) => ownerText(code && PHOTO_ERRORS.includes(code) ? `photoErrors.${code}` : 'photoErrors.generic');

  const photos = useBatchUpload({
    maxFiles: MAX_PHOTOS,
    invalidSize: photoMessage('MEDIA_CONTENT_INVALID'),
    invalidType: photoMessage('MEDIA_MIME_TYPE_INVALID'),
    unreadable: photoMessage(null),
    upload: async (payload) => {
      const propertyId = createdRef.current;
      if (!propertyId) return photoMessage(null);
      try {
        const result = await addMedia(client, propertyId, payload);
        return result.error || !result.data || result.data.status !== 'READY' ? photoMessage(result.error) : null;
      } catch {
        return photoMessage(null);
      }
    },
    onUploaded: async () => {
      if (createdRef.current) await ensureCover(client, createdRef.current);
    },
  });
  const previewFor = useFilePreviews(photos.items);

  const typeMissing = typeFields.propertyTypeRequired;
  const documentMissing = typeFields.documentRequired && !typeFields.documentType;
  const problems = {
    nameEn: !nameEn.trim(), nameFr: !nameFr.trim(), addressLine: !addressLine.trim(), type: typeMissing, document: documentMissing,
  };
  const valid = !Object.values(problems).some(Boolean) && Boolean(ownerId && timezone) && typeFields.ready;
  const dirty = Boolean(nameEn || nameFr || addressLine || descriptionEn || descriptionFr || typeFields.propertyType || photos.total > 0) && !createdId;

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
    const complete = await photos.start();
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
    const result = await createProperty(client, { ownerId, nameEn, nameFr, timezone, addressLine, descriptionEn, descriptionFr, ...typeFields.body });
    if (result.error || !result.data) {
      setBusy(false);
      const key = `errors.${result.error ?? ''}`;
      const message = text(key);
      setFormError(message === key ? text('errors.generic') : message);
      return;
    }
    createdRef.current = result.data.id;
    setCreatedId(result.data.id);
    await uploadPhotos(result.data.id);
    setBusy(false);
  };

  return {
    owners, ownerId, setOwnerId, typeFields, nameEn, setNameEn, nameFr, setNameFr, addressLine, setAddressLine,
    descriptionEn, setDescriptionEn, descriptionFr, setDescriptionFr, timezone, busy, formError, submit,
    photos, previewFor, createdId, attempted, problems, valid,
    photosPartial: Boolean(createdId) && !busy && photos.total > 0 && !photos.running && photos.done < photos.total,
    photoLimitBytes: MAX_IMAGE_BYTES,
    cancel: () => navigate('/properties'),
    continueToProperty: () => { if (createdId) openProperty(createdId); },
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
    },
  };
};

export type PropertyCreateView = ReturnType<typeof usePropertyCreate>;
